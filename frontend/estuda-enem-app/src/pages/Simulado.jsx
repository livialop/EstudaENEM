import React, { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import "../styles/Simulado.css";

import NavBar from "../components/NavBar";
import Sidebar from "./areainicial/Sidebar";
import SimuladoHero from "./simulado/SimuladoHero";
import SimuladoResumo from "./simulado/SimuladoResumo";
import SimuladosDisponiveis from "./simulado/SimuladosDisponiveis";
import HistoricoSimulados from "./simulado/HistoricoSimulados";
import { ANOS, AREAS } from "./selecionarquest/areas";
import { buscarQuestoes } from "../utils/simuladoService";
import { useAuth } from "./areausuario/AuthContext";

function lerHistorico() {
  try {
    const dados = JSON.parse(localStorage.getItem("estudaenem_historico_simulados") || "[]");
    return Array.isArray(dados) ? dados : [];
  } catch {
    return [];
  }
}

export default function Simulado() {
  const { isAuthenticated, isLoading, logout } = useAuth();
  const navigate = useNavigate();
  const [historico, setHistorico] = useState(lerHistorico);
  const [contagens, setContagens] = useState({});

  useEffect(() => {
    let ativo = true;

    Promise.all(ANOS.slice(0, 4).map(async (prova) => {
      try {
        const questoes = await buscarQuestoes({ provaId: prova.value, ano: prova.ano });
        return [prova.value, Array.isArray(questoes) ? questoes.length : 0];
      } catch {
        return [prova.value, 0];
      }
    })).then((pares) => {
      if (ativo) setContagens(Object.fromEntries(pares));
    });

    return () => { ativo = false; };
  }, []);

  useEffect(() => {
    const atualizar = () => setHistorico(lerHistorico());
    window.addEventListener("storage", atualizar);
    window.addEventListener("focus", atualizar);
    return () => {
      window.removeEventListener("storage", atualizar);
      window.removeEventListener("focus", atualizar);
    };
  }, []);

  const simulados = useMemo(() => ANOS.slice(0, 4).map((prova, indice) => ({
    id: prova.value,
    titulo: `Simulado ENEM ${prova.ano}`,
    questoes: contagens[prova.value] || 0,
    duracao: "5h30min",
    nivel: indice < 2 ? "Difícil" : "Médio",
    cor: ["azul", "roxo", "verde", "laranja"][indice],
    provaId: prova.value,
    ano: prova.ano,
    disciplina: null,
  })), [contagens]);

  const melhorResultado = useMemo(() => {
    if (!historico.length) return 0;
    return Math.max(...historico.map((item) => Number(item.nota) || 0));
  }, [historico]);

  const melhorSimulado = useMemo(() => {
    const melhor = historico.find((item) => Number(item.nota) === melhorResultado);
    return melhor?.simulado || "Nenhum simulado realizado";
  }, [historico, melhorResultado]);

  function iniciarSimulado(simulado) {
    const params = new URLSearchParams();
    params.set("prova_id", String(simulado.provaId));
    params.set("ano", String(simulado.ano));
    params.set("disciplina", "todas");
    navigate(`/simulado/resolver?${params.toString()}`);
  }

  function iniciarPorArea(area) {
    const prova = ANOS[0];
    const params = new URLSearchParams();
    params.set("prova_id", String(prova.value));
    params.set("ano", String(prova.ano));
    params.set("disciplina", area.disciplina || "todas");
    navigate(`/simulado/resolver?${params.toString()}`);
  }

  if (isLoading) return <div style={{ padding: 24, textAlign: "center" }}>Carregando...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <>
      <NavBar />
      <div className="simulado-layout">
        <Sidebar activeItem="Simulado" onSair={logout} />
        <main className="simulado-content">
          <SimuladoHero onIniciar={() => iniciarSimulado(simulados[0])} />

          <SimuladoResumo
            realizados={historico.length}
            melhorResultado={melhorResultado}
            melhorSimulado={melhorSimulado}
          />

          <SimuladosDisponiveis simulados={simulados} onIniciar={iniciarSimulado} />

          <section className="sim-card sim-areas-simulado">
            <header className="sim-secao__cabecalho">
              <div>
                <h2 className="sim-secao__titulo">Simulados por área</h2>
                <p className="sim-secao__subtitulo">Pratique uma área específica usando questões reais da prova</p>
              </div>
            </header>
            <div className="sim-areas-simulado__grade">
              {AREAS.map((area) => (
                <button key={area.id} type="button" className="sim-area-btn" onClick={() => iniciarPorArea(area)}>
                  {area.titulo}
                </button>
              ))}
            </div>
          </section>

          <section className="simulado-colunas">
            <HistoricoSimulados historico={historico} />
          </section>
        </main>
      </div>
    </>
  );
}

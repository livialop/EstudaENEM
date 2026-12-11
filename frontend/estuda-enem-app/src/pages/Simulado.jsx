<<<<<<< HEAD
import React from "react";
import { useNavigate } from "react-router-dom";
=======
import { useEffect, useState } from "react";
>>>>>>> 3ef3cb67266736f9fe15e76e7ad630e44ab4281f
import "../styles/Simulado.css";

import NavBar from "../components/NavBar";
import Sidebar from "./areainicial/Sidebar";
import SimuladoHero from "./simulado/SimuladoHero";
import SimuladoResumo from "./simulado/SimuladoResumo";
import SimuladosDisponiveis from "./simulado/SimuladosDisponiveis";
import HistoricoSimulados from "./simulado/HistoricoSimulados";
import SelecaoSimulado from "./simulado/SelecaoSimulado";

import { useAuth } from "./areausuario/AuthContext";
import { Navigate, useNavigate } from "react-router-dom";
import {
  buscarProvasDisponiveis,
  buscarResultadosSimulado,
} from "../utils/simuladoService";

// Página de simulados: reúne resumo, provas disponíveis e histórico do usuário.

export default function Simulado() {
<<<<<<< HEAD
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, logout } = useAuth();
=======
  const { isAuthenticated, isLoading, token } = useAuth();
  const navigate = useNavigate();
  const [provas, setProvas] = useState([]);
  const [resultados, setResultados] = useState([]);
  const [carregandoProvas, setCarregandoProvas] = useState(true);
  const [carregandoResultados, setCarregandoResultados] = useState(true);
  const [erroProvas, setErroProvas] = useState("");
  const [erroResultados, setErroResultados] = useState("");

  useEffect(() => {
    const controlador = new AbortController();
    buscarProvasDisponiveis({ signal: controlador.signal })
      .then(setProvas)
      .catch((erro) => {
        if (erro.name !== "AbortError") setErroProvas(erro.message);
      })
      .finally(() => {
        if (!controlador.signal.aborted) setCarregandoProvas(false);
      });

    return () => controlador.abort();
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !token) return undefined;

    const controlador = new AbortController();
    buscarResultadosSimulado(token, { signal: controlador.signal })
      .then(setResultados)
      .catch((erro) => {
        if (erro.name !== "AbortError") setErroResultados(erro.message);
      })
      .finally(() => {
        if (!controlador.signal.aborted) setCarregandoResultados(false);
      });

    return () => controlador.abort();
  }, [isAuthenticated, token]);
>>>>>>> 3ef3cb67266736f9fe15e76e7ad630e44ab4281f

  if (isLoading) {
    return <div style={{ padding: 24, textAlign: "center" }}>Carregando...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const melhorResultado = resultados.reduce(
    (melhor, resultado) =>
      resultado.percentual > (melhor?.percentual ?? -1) ? resultado : melhor,
    null
  );

  const rotuloDisciplina = (disciplina) =>
    ({
      linguagens: "Linguagens",
      "ciencias-humanas": "Ciências Humanas",
      "ciencias-natureza": "Ciências da Natureza",
      matematica: "Matemática",
      todas: "Todas as áreas",
    })[disciplina] ?? disciplina;

  const historico = resultados.map((resultado) => ({
    id: resultado.id,
    simulado: `ENEM ${resultado.ano} · ${rotuloDisciplina(resultado.disciplina)}`,
    data: new Date(resultado.data_conclusao).toLocaleDateString("pt-BR"),
    acertos: `${resultado.acertos}/${resultado.total_questoes}`,
    nota: resultado.percentual,
  }));

  const cores = ["azul", "roxo", "verde", "laranja"];
  const simulados = provas.map((prova, indice) => ({
    id: prova.id,
    ano: prova.ano,
    titulo: `Simulado ENEM ${prova.ano}`,
    questoes: prova.total_questoes,
    duracao: prova.total_questoes >= 90 ? "5h30min" : "1h30min",
    nivel: "Completo",
    icone: "",
    cor: cores[indice % cores.length],
  }));

  function iniciarSimulado({ ano, disciplina }) {
    const area = {
      linguagens: "linguagens",
      "ciencias-humanas": "humanas",
      "ciencias-natureza": "natureza",
      matematica: "matematica",
      todas: "todas",
    }[disciplina];

    if (!area) return;
    navigate(`/simulado/${ano}/${area}`);
  }

  function iniciarSelecao() {
    document
      .getElementById("selecionar-simulado")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <NavBar />

      <div className="simulado-layout">
        <Sidebar
          activeItem="Simulado"
          onSair={() => navigate("/areainicial")}
        />

        <main className="simulado-content">
          <SimuladoHero onIniciar={iniciarSelecao} />

          <SelecaoSimulado
            provas={provas}
            carregandoProvas={carregandoProvas}
            erroProvas={erroProvas}
            onIniciar={iniciarSimulado}
          />

<<<<<<< HEAD
          <SimuladosDisponiveis
            onIniciar={() => navigate("/selecionarquest?modo=simulado")}
=======
          <SimuladoResumo
            realizados={resultados.length}
            melhorResultado={melhorResultado?.percentual ?? 0}
            melhorSimulado={
              melhorResultado
                ? `ENEM ${melhorResultado.ano} · ${rotuloDisciplina(
                    melhorResultado.disciplina
                  )}`
                  : erroResultados
                    ? "Histórico indisponível"
                    : "Nenhum simulado concluído"
            }
            carregando={carregandoResultados || Boolean(erroResultados)}
>>>>>>> 3ef3cb67266736f9fe15e76e7ad630e44ab4281f
          />

          <SimuladosDisponiveis
            simulados={simulados}
            onIniciar={(simulado) =>
              iniciarSimulado({ ano: simulado.ano, disciplina: "todas" })
            }
          />

          <HistoricoSimulados
            historico={historico}
            carregando={carregandoResultados}
            erro={erroResultados}
          />
        </main>
      </div>
    </>
  );
}

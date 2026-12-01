import React, { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";

import "../styles/Simulado.css";
import "../styles/ResolverQuestoes.css";

import NavBar from "../components/NavBar";
import PainelCronometro from "./resolversimulado/PainelCronometro";
import NavegadorBloco from "./resolverquestoes/NavegadorBloco";
import CartaoQuestao from "./resolverquestoes/CartaoQuestao";
import ResultadoFinal from "./resolverquestoes/ResultadoFinal";
import EstadoMensagem from "./resolverquestoes/EstadoMensagem";

import { rotuloArea } from "./resolverquestoes/constantes";
import { TAMANHO_BLOCO, useSessaoQuestoes } from "./resolverquestoes/UseSessaoQuestoes";
import { useAuth } from "./areausuario/AuthContext";

const DURACOES = {
  todas: 5 * 60 * 60,
  linguagens: 90 * 60,
  "ciencias-humanas": 90 * 60,
  "ciencias-natureza": 90 * 60,
  matematica: 90 * 60,
};

function lerHistorico() {
  try {
    const dados = JSON.parse(localStorage.getItem("estudaenem_historico_simulados") || "[]");
    return Array.isArray(dados) ? dados : [];
  } catch {
    return [];
  }
}

export default function ResolverSimulado() {
  const { isAuthenticated, isLoading, logout } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const provaId = params.get("prova_id");
  const ano = params.get("ano") || "";
  const disciplinaParam = params.get("disciplina") || "todas";
  const disciplina = disciplinaParam === "todas" ? null : disciplinaParam;
  const duracao = DURACOES[disciplinaParam] || DURACOES.todas;

  const sessao = useSessaoQuestoes({
    provaId,
    ano,
    disciplina,
    habilitado: isAuthenticated && Boolean(provaId),
  });

  const [restantes, setRestantes] = useState(duracao);
  const registrado = useRef(false);

  useEffect(() => {
    setRestantes(duracao);
    registrado.current = false;
  }, [provaId, disciplinaParam, duracao]);

  useEffect(() => {
    if (!sessao.status || sessao.status !== "pronto") return undefined;

    const intervalo = window.setInterval(() => {
      setRestantes((tempo) => {
        if (tempo <= 1) {
          window.clearInterval(intervalo);
          return 0;
        }
        return tempo - 1;
      });
    }, 1000);

    return () => window.clearInterval(intervalo);
  }, [sessao.status]);

  useEffect(() => {
    if (restantes === 0 && sessao.status === "pronto" && !registrado.current) {
      registrado.current = true;
      sessao.finalizar();
    }
  }, [restantes, sessao.status, sessao]);

  useEffect(() => {
    if (sessao.fase !== "final") return;

    const estatisticas = sessao.estatisticasFinal;
    const historico = lerHistorico();
    const chave = `${provaId || "sem-prova"}-${disciplinaParam}`;

    if (!historico.some((item) => item.chave === chave)) {
      historico.unshift({
        id: `${chave}-${Date.now()}`,
        chave,
        simulado: `Simulado ENEM ${ano}`,
        data: new Date().toLocaleDateString("pt-BR"),
        acertos: `${estatisticas.acertos}/${estatisticas.total}`,
        nota: estatisticas.percentual,
        encerradoPorTempo: restantes === 0,
      });
      localStorage.setItem("estudaenem_historico_simulados", JSON.stringify(historico.slice(0, 20)));
    }
  }, [sessao.fase, sessao.estatisticasFinal, provaId, ano, disciplinaParam, restantes]);

  if (isLoading) return <div style={{ padding: 24, textAlign: "center" }}>Carregando...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!provaId) return <Navigate to="/simulados" replace />;

  const irParaSimulados = () => navigate("/simulados");
  const irParaInicio = () => navigate("/areainicial");

  function abandonar() {
    if (window.confirm("Deseja abandonar o simulado? Seu progresso será perdido.")) {
      irParaSimulados();
    }
  }

  function renderPrincipal() {
    if (sessao.status === "carregando") return <EstadoMensagem tipo="carregando" />;
    if (sessao.status === "erro") return <EstadoMensagem tipo="erro" mensagem={sessao.erro} onTentarNovamente={sessao.recarregar} onVoltar={irParaSimulados} />;
    if (sessao.status === "vazio") return <EstadoMensagem tipo="vazio" onVoltar={irParaSimulados} />;

    if (sessao.fase === "final") {
      return (
        <>
          {restantes === 0 && <div className="rq-tempo-esgotado" role="alert">Tempo encerrado. O resultado foi calculado com as respostas já confirmadas.</div>}
          <ResultadoFinal
            estatisticas={sessao.estatisticasFinal}
            questoes={sessao.questoesVistas}
            respostas={sessao.respostas}
            onTentarNovamente={sessao.tentarNovamente}
            onNovaSelecao={irParaSimulados}
            onVoltarInicio={irParaInicio}
          />
        </>
      );
    }

    if (sessao.fase === "resumoBloco") {
      return (
        <section className="rq-card rq-resumo">
          <h2 className="rq-resumo__titulo">Resumo do bloco</h2>
          <p className="rq-resumo__texto">
            Você respondeu {sessao.estatisticasBloco.acertos} questões corretamente neste bloco.
          </p>
          <div className="rq-resumo__acoes">
            {sessao.temProximoBloco && (
              <button type="button" className="sim-btn sim-btn--primario" onClick={sessao.continuarBloco}>Próximo bloco</button>
            )}
            <button type="button" className="sim-btn sim-btn--secundario" onClick={sessao.revisarBloco}>Revisar bloco</button>
            <button type="button" className="sim-btn sim-btn--primario" onClick={sessao.finalizar}>Finalizar simulado</button>
          </div>
        </section>
      );
    }

    const { questao } = sessao;
    return (
      <CartaoQuestao
        questao={questao}
        numeroExibido={questao.numero ?? sessao.posicao}
        ano={ano}
        rascunho={sessao.rascunhos[questao.id]}
        resposta={sessao.respostas[questao.id]}
        marcada={Boolean(sessao.marcadas[questao.id])}
        ehPrimeira={sessao.atual === 0}
        ehUltima={sessao.atual === sessao.questoesBloco.length - 1}
        onSelecionar={restantes > 0 ? sessao.selecionar : () => {}}
        onConfirmar={restantes > 0 ? sessao.confirmar : () => {}}
        onAnterior={sessao.anterior}
        onProxima={sessao.proxima}
        onMarcar={sessao.alternarMarcacao}
      />
    );
  }

  const mostrarLateral = sessao.status === "pronto";

  return (
    <>
      <NavBar />
      <div className={`rq-layout${mostrarLateral ? "" : " rq-layout--sem-lateral"}`}>
        {mostrarLateral && (
          <aside className="rq-lateral">
            <PainelCronometro
              restantes={restantes}
              total={sessao.pool.length}
              respondidas={sessao.respondidas}
              nome={`Simulado ENEM${ano ? ` ${ano}` : ""}`}
            />
            <NavegadorBloco
              questoes={sessao.questoesBloco}
              atual={sessao.atual}
              respostas={sessao.respostas}
              marcadas={sessao.marcadas}
              onIrPara={restantes > 0 ? sessao.irPara : () => {}}
            />
            <button type="button" className="rq-abandonar" onClick={abandonar}>Abandonar prova</button>
            <button type="button" className="rq-sair" onClick={logout}><span aria-hidden="true">⎋</span> Sair</button>
          </aside>
        )}
        <main className="rq-principal">{renderPrincipal()}</main>
      </div>
    </>
  );
}

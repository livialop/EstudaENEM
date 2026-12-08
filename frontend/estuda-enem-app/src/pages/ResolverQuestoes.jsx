import { useCallback, useEffect, useRef, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";

// Reaproveita tokens (:root) e a navbar da página de simulados.
import "../styles/Simulado.css";
import "../styles/ResolverQuestoes.css";

import NavBar from "../components/NavBar";
import PainelProva from "./resolverquestoes/PainelProva";
import ProgressoProva from "./resolverquestoes/ProgressoProva";
import NavegadorBloco from "./resolverquestoes/NavegadorBloco";
import CartaoQuestao from "./resolverquestoes/CartaoQuestao";
import ResumoBloco from "./resolverquestoes/ResumoBloco";
import ResultadoFinal from "./resolverquestoes/ResultadoFinal";
import EstadoMensagem from "./resolverquestoes/EstadoMensagem";

import { rotuloArea } from "./resolverquestoes/constantes";
import { TAMANHO_BLOCO, useSessaoQuestoes } from "./resolverquestoes/UseSessaoQuestoes";

import { useAuth } from "./areausuario/AuthContext";
import { salvarResultadoSimulado } from "../utils/simuladoService";

// Página de resolução: coordena filtros da URL, estados da sessão e componentes da prova.
export default function ResolverQuestoes({
  modoSimulado = false,
  anoSimulado,
  disciplinaSimulado,
} = {}) {
  const { token, isAuthenticated, isLoading, logout } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const provaId = params.get("prova_id");
  const ano = anoSimulado ?? params.get("ano");
  const disciplinaParam =
    disciplinaSimulado ?? params.get("disciplina");
  const ehSimulado = modoSimulado || params.get("modo") === "simulado";
  const idioma = params.get("idioma") || (ehSimulado ? "original" : null);
  // "todas" (ou ausente) = não filtra por disciplina
  const disciplina = !disciplinaParam || disciplinaParam === "todas" ? null : disciplinaParam;

  const temFiltroDeProva = Boolean(provaId || ano);

  const sessao = useSessaoQuestoes({
    provaId,
    ano,
    disciplina,
    idioma,
    habilitado: isAuthenticated && temFiltroDeProva,
  });
  const [salvamento, setSalvamento] = useState(null);
  const ultimoEnvioRef = useRef(null);

  const salvarResultado = useCallback(async () => {
    if (!token || !ano) {
      setSalvamento({
        sessaoId: sessao.sessaoId,
        status: "erro",
        erro: "Não foi possível identificar sua sessão ou o ano da prova.",
      });
      return;
    }

    setSalvamento({ sessaoId: sessao.sessaoId, status: "salvando" });
    try {
      await salvarResultadoSimulado(token, {
        sessao_id: sessao.sessaoId,
        ano: Number(ano),
        disciplina: disciplina ?? "todas",
        respostas: Object.entries(sessao.respostas).map(
          ([questaoId, resposta]) => ({
            questao_id: Number(questaoId),
            resposta,
          })
        ),
      });
      setSalvamento({ sessaoId: sessao.sessaoId, status: "salvo" });
    } catch (erro) {
      setSalvamento({
        sessaoId: sessao.sessaoId,
        status: "erro",
        erro: erro.message,
      });
    }
  }, [ano, disciplina, sessao.respostas, sessao.sessaoId, token]);

  useEffect(() => {
    if (
      !ehSimulado ||
      sessao.status !== "pronto" ||
      sessao.fase !== "final" ||
      ultimoEnvioRef.current === sessao.sessaoId
    ) {
      return;
    }

    ultimoEnvioRef.current = sessao.sessaoId;
    salvarResultado();
  }, [
    ehSimulado,
    salvarResultado,
    sessao.fase,
    sessao.sessaoId,
    sessao.status,
  ]);

  if (isLoading) {
    return <div style={{ padding: 24, textAlign: "center" }}>Carregando...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Sem prova escolhida não há o que resolver: volta para a seleção.
  if (!temFiltroDeProva) {
    return <Navigate to={ehSimulado ? "/simulados" : "/selecionarquest"} replace />;
  }

  const irParaSelecao = () =>
    navigate(ehSimulado ? "/simulados" : "/selecionarquest");
  const irParaInicio = () => navigate("/areainicial");

  function abandonar() {
    if (window.confirm("Deseja abandonar a prova? Seu progresso será perdido.")) {
      irParaSelecao();
    }
  }

  function renderPrincipal() {
    if (sessao.status === "carregando") {
      return <EstadoMensagem tipo="carregando" />;
    }

    if (sessao.status === "erro") {
      return (
        <EstadoMensagem
          tipo="erro"
          mensagem={sessao.erro}
          onTentarNovamente={sessao.recarregar}
          onVoltar={irParaSelecao}
        />
      );
    }

    if (sessao.status === "vazio") {
      return <EstadoMensagem tipo="vazio" onVoltar={irParaSelecao} />;
    }

    if (sessao.fase === "final") {
      return (
        <ResultadoFinal
          estatisticas={sessao.estatisticasFinal}
          questoes={sessao.questoesVistas}
          respostas={sessao.respostas}
          salvamento={
            salvamento?.sessaoId === sessao.sessaoId ? salvamento : null
          }
          onSalvarNovamente={salvarResultado}
          onTentarNovamente={sessao.tentarNovamente}
          onNovaSelecao={irParaSelecao}
          onVoltarInicio={irParaInicio}
        />
      );
    }

    if (sessao.fase === "resumoBloco") {
      return (
        <ResumoBloco
          numeroBloco={sessao.bloco + 1}
          totalBlocos={sessao.totalBlocos}
          estatisticas={sessao.estatisticasBloco}
          temProximoBloco={sessao.temProximoBloco}
          tamanhoBloco={TAMANHO_BLOCO}
          onContinuar={sessao.continuarBloco}
          onRevisar={sessao.revisarBloco}
          onFinalizar={sessao.finalizar}
        />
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
        onSelecionar={sessao.selecionar}
        onConfirmar={sessao.confirmar}
        onAnterior={sessao.anterior}
        onProxima={sessao.proxima}
        onMarcar={sessao.alternarMarcacao}
      />
    );
  }

  const mostrarLateral = sessao.status === "pronto" && sessao.fase === "questao";

  return (
    <>
      <NavBar />

      <div className={`rq-layout${mostrarLateral ? "" : " rq-layout--sem-lateral"}`}>
        {mostrarLateral && (
          <aside className="rq-lateral">
            <PainelProva
              titulo={`${ehSimulado ? "Simulado" : "Questões"} ENEM${ano ? ` ${ano}` : ""}`}
              area={rotuloArea(disciplina)}
              posicao={sessao.posicao}
              total={sessao.pool.length}
              bloco={sessao.bloco + 1}
              totalBlocos={sessao.totalBlocos}
              onAbandonar={abandonar}
            />

            <ProgressoProva respondidas={sessao.respondidas} total={sessao.pool.length} />

            <NavegadorBloco
              questoes={sessao.questoesBloco}
              atual={sessao.atual}
              respostas={sessao.respostas}
              marcadas={sessao.marcadas}
              onIrPara={sessao.irPara}
            />

            <button type="button" className="rq-sair" onClick={logout}>
              <span aria-hidden="true">⎋</span> Sair
            </button>
          </aside>
        )}

        <main className="rq-principal">{renderPrincipal()}</main>
      </div>
    </>
  );
}
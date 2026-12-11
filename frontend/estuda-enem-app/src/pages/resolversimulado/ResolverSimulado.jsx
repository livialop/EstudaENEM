import React, { useEffect } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import NavBar from "../../components/NavBar";
import { useAuth } from "../areausuario/AuthContext";
import EstadoMensagem from "../resolverquestoes/EstadoMensagem";
import { rotuloArea } from "../resolverquestoes/constantes";
import PainelSimulado from "./PainelSimulado";
import QuestaoSimulado from "./QuestaoSimulado";
import ResultadoSimulado from "./ResultadoSimulado";
import { useSessaoSimulado } from "./useSessaoSimulado";
import "./ResolverSimulado.css";

export default function ResolverSimulado() {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const provaId = params.get("prova_id");
  const ano = params.get("ano");
  const disciplinaParam = params.get("disciplina");
  const disciplina = !disciplinaParam || disciplinaParam === "todas" ? null : disciplinaParam;
  const sessao = useSessaoSimulado({ provaId, ano, disciplina });

  useEffect(() => {
    if (sessao.status !== "pronto" || sessao.finalizado) return undefined;
    let restante = sessao.tempo;
    const interval = window.setInterval(() => {
      restante -= 1;
      sessao.setTempo(Math.max(0, restante));
      if (restante <= 0) {
        window.clearInterval(interval);
        sessao.finalizar();
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [sessao.status, sessao.finalizado, sessao.setTempo, sessao.finalizar]);

  if (isLoading) return <div className="rs-message">Carregando...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!provaId || !ano) return <Navigate to="/selecionarquest?modo=simulado" replace />;

  const confirmarFinalizacao = () => {
    if (window.confirm("Deseja finalizar o simulado agora?")) sessao.finalizar();
  };

  let conteudo;
  if (sessao.status === "carregando") {
    conteudo = <EstadoMensagem tipo="carregando" />;
  } else if (sessao.status === "erro") {
    conteudo = <EstadoMensagem tipo="erro" mensagem={sessao.erro} onVoltar={() => navigate("/selecionarquest?modo=simulado")} />;
  } else if (sessao.status === "insuficiente") {
    conteudo = <section className="rs-question rs-message"><h1>Não há questões suficientes</h1><p>Esta seleção precisa ter 45 questões válidas para iniciar o simulado.</p><button className="rs-button primary" onClick={() => navigate("/selecionarquest?modo=simulado")}>Escolher outra área ou ano</button></section>;
  } else if (sessao.finalizado) {
    conteudo = <ResultadoSimulado estatisticas={sessao.estatisticas} questoes={sessao.questoes} respostas={sessao.respostas} onNovaSelecao={() => navigate("/selecionarquest?modo=simulado")} onInicio={() => navigate("/simulados")} />;
  } else {
    conteudo = <>
      <div className="rs-instruction">Leia o enunciado com atenção. Suas respostas ficam salvas enquanto você navega.</div>
      <QuestaoSimulado questao={sessao.questao} numero={sessao.atual + 1} ano={ano} resposta={sessao.respostas[sessao.questao.id]} marcada={Boolean(sessao.marcadas[sessao.questao.id])}
        onResponder={(letra) => sessao.responder(sessao.questao.id, letra)} onMarcar={() => sessao.alternarMarcacao(sessao.questao.id)}
        onAnterior={() => sessao.setAtual((atual) => Math.max(0, atual - 1))}
        onProxima={() => sessao.atual === sessao.questoes.length - 1 ? confirmarFinalizacao() : sessao.setAtual((atual) => Math.min(sessao.questoes.length - 1, atual + 1))}
        ehUltima={sessao.atual === sessao.questoes.length - 1} />
    </>;
  }

  return <><NavBar /><div className="rs-layout">
    {sessao.status === "pronto" && !sessao.finalizado && <PainelSimulado ano={ano} area={rotuloArea(disciplina)} atual={sessao.atual} respondidas={sessao.respondidas} questoes={sessao.questoes} respostas={sessao.respostas} marcadas={sessao.marcadas} tempo={sessao.tempo} onIr={sessao.setAtual} onFinalizar={confirmarFinalizacao} />}
    <main className="rs-main">{conteudo}</main>
  </div></>;
}

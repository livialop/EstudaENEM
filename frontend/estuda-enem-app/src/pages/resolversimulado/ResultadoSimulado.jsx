import React from "react";

export default function ResultadoSimulado({ estatisticas, questoes, respostas, onNovaSelecao, onInicio }) {
  return (
    <section className="rs-question rs-result">
      <h1>Simulado finalizado</h1>
      <p className="rs-muted">Você respondeu {estatisticas.respondidas} de {estatisticas.total} questões.</p>
      <div className="rs-result-stats"><div><strong>{estatisticas.acertos}</strong><span>Acertos</span></div><div><strong>{estatisticas.emBranco}</strong><span>Em branco</span></div><div><strong>{estatisticas.total}</strong><span>Total</span></div></div>
      <h2>Suas respostas</h2>
      <div className="rs-result-grid">{questoes.map((q, i) => <span key={q.id} className={respostas[q.id] ? "is-answered" : ""}>Questão {i + 1}: {respostas[q.id] || "Em branco"}</span>)}</div>
      <div className="rs-footer"><button type="button" className="rs-button secondary" onClick={onNovaSelecao}>Escolher outro simulado</button><button type="button" className="rs-button primary" onClick={onInicio}>Voltar aos simulados</button></div>
    </section>
  );
}

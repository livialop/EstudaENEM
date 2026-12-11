import React from "react";

export function formatarTempo(segundos) {
  const horas = Math.floor(segundos / 3600);
  const minutos = Math.floor((segundos % 3600) / 60);
  const resto = segundos % 60;
  return [horas, minutos, resto].map((n) => String(n).padStart(2, "0")).join(":");
}

export default function PainelSimulado({ ano, area, atual, respondidas, questoes, respostas, marcadas, onIr, onFinalizar, tempo }) {
  const percentual = questoes.length ? Math.round((respondidas / questoes.length) * 100) : 0;
  return (
    <aside className="rs-sidebar">
      <section className="rs-box">
        <h2>Simulado ENEM {ano}</h2>
        <p className="rs-muted">{area}</p>
        <div className="rs-divider"><span>Questão</span><strong>{atual + 1} de {questoes.length}</strong></div>
        <button type="button" className="rs-danger" onClick={onFinalizar}>Finalizar simulado</button>
      </section>
      <section className="rs-box rs-clock" aria-label="Tempo de prova">
        <span>Tempo de prova</span><strong role="timer">{formatarTempo(tempo)}</strong><small>de 01:30:00</small>
        <div className="rs-progress"><i style={{ width: `${percentual}%` }} /></div>
        <small>{percentual}% respondidas</small>
      </section>
      <section className="rs-box">
        <h3>Navegação</h3>
        <div className="rs-grid">
          {questoes.map((q, i) => (
            <button key={q.id} type="button" onClick={() => onIr(i)} aria-label={`Questão ${i + 1}${respostas[q.id] ? ", respondida" : ", em branco"}`} aria-current={i === atual ? "step" : undefined}
              className={`${respostas[q.id] ? "is-answered" : ""} ${i === atual ? "is-current" : ""} ${marcadas[q.id] ? "is-flagged" : ""}`}>
              {i + 1}
            </button>
          ))}
        </div>
      </section>
    </aside>
  );
}

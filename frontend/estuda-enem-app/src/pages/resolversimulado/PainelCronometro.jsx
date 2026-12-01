import React from "react";

function formatarTempo(segundos) {
  const seguro = Math.max(0, segundos);
  const horas = Math.floor(seguro / 3600);
  const minutos = Math.floor((seguro % 3600) / 60);
  const resto = seguro % 60;
  return `${String(horas).padStart(2, "0")}:${String(minutos).padStart(2, "0")}:${String(resto).padStart(2, "0")}`;
}

export default function PainelCronometro({ restantes, total, respondidas, nome }) {
  const percentual = total ? Math.round((respondidas / total) * 100) : 0;
  const acabou = restantes <= 0;

  return (
    <section className="sim-card rq-painel rq-cronometro">
      <h2 className="rq-painel__titulo">{nome}</h2>
      <p className="rq-painel__area">Tempo de prova</p>
      <div className={`rq-tempo ${acabou ? "rq-tempo--encerrado" : ""}`}>
        {formatarTempo(restantes)}
      </div>
      <div className="rq-barra rq-barra--tempo">
        <div className="rq-barra__preenchida" style={{ width: `${Math.max(0, Math.min(100, 100 - percentual))}%` }} />
      </div>

      <div className="rq-progresso__numeros">
        <div>
          <strong>{respondidas}</strong>
          <span className="rq-progresso__rotulo">Respondidas</span>
        </div>
        <div>
          <strong>{total}</strong>
          <span className="rq-progresso__rotulo">Questões</span>
        </div>
      </div>
    </section>
  );
}

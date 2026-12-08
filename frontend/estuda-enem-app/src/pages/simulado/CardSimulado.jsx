import React from "react";
import { Clock3, ListChecks, Play, Signal } from "lucide-react";

export default function CardSimulado({
  titulo,
  questoes,
  duracao,
  nivel,
  icone,
  cor = "azul",
  onIniciar,
}) {
  const Icone = icone;

  return (
    <article className="sim-card sim-card-simulado">
      <span
        className={`sim-card-simulado__icone sim-card-simulado__icone--${cor}`}
        aria-hidden="true"
      >
        {Icone && <Icone size={19} strokeWidth={1.8} />}
      </span>

      <h3 className="sim-card-simulado__titulo">{titulo}</h3>

      <ul className="sim-card-simulado__info">
        <li>
          <ListChecks size={14} aria-hidden="true" /> {questoes} questões
        </li>
        <li>
          <Clock3 size={14} aria-hidden="true" /> {duracao}
        </li>
        <li>
          <Signal size={14} aria-hidden="true" /> Nível: <strong>{nivel}</strong>
        </li>
      </ul>

      <button
        type="button"
        className="sim-btn sim-btn--primario sim-btn--bloco"
        onClick={onIniciar}
      >
        <Play size={14} aria-hidden="true" /> Iniciar
      </button>
    </article>
  );
}

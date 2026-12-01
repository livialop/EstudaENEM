import React from "react";
import CardSimulado from "./CardSimulado";

export default function SimuladosDisponiveis({ simulados = [], onIniciar }) {
  return (
    <section className="sim-card sim-disponiveis">
      <header className="sim-secao__cabecalho">
        <div>
          <h2 className="sim-secao__titulo">Simulados disponíveis</h2>
          <p className="sim-secao__subtitulo">
            Escolha um desafio e comece a treinar agora
          </p>
        </div>

        <button type="button" className="sim-link">
          Ver todos os simulados <span aria-hidden="true">›</span>
        </button>
      </header>

      <div className="sim-disponiveis__grade">
        {simulados.map((simulado) => (
          <CardSimulado
            key={simulado.id}
            {...simulado}
            onIniciar={() => onIniciar?.(simulado)}
          />
        ))}
      </div>
    </section>
  );
}

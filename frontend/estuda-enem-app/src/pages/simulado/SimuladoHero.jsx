import React from "react";
import { Play } from "lucide-react";
import JoaoEnemImage from "../../assets/Joao_ENEM.png";

export default function SimuladoHero({ onIniciar }) {
  return (
    <section className="sim-hero">
      <div className="sim-hero__texto">
        <h1 className="sim-hero__titulo">
          Simulado para <br />
          sua <span>aprovação</span>
        </h1>

        <p className="sim-hero__subtitulo">Treine como se fosse o dia da prova.</p>

        <p className="sim-hero__descricao">
          Realize simulados completos com cronômetro, correção automática e
          análise detalhada do seu desempenho.
        </p>

        <button type="button" className="sim-btn sim-btn--primario" onClick={onIniciar}>
          <Play size={15} aria-hidden="true" /> Iniciar simulado
        </button>
      </div>

      <img
        className="sim-hero__imagem"
        src={JoaoEnemImage}
        alt="João ENEM ilustrando a área de simulados"
      />
    </section>
  );
}

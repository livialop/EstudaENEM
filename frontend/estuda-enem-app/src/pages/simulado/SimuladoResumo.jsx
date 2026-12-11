import React from "react";
import { ClipboardCheck, Trophy } from "lucide-react";

export default function SimuladoResumo({
  realizados = 0,
  melhorResultado = 0,
  melhorSimulado = "Simulado ENEM 01",
  carregando = false,
}) {
  return (
    <section className="sim-resumo">
      <article className="sim-card sim-resumo__card">
        <span className="sim-resumo__icone" aria-hidden="true">
          <ClipboardCheck size={26} strokeWidth={1.8} />
        </span>
        <div>
          <h2 className="sim-resumo__titulo">Simulados realizados</h2>
          <p className="sim-resumo__valor">{carregando ? "—" : realizados}</p>
          <p className="sim-resumo__nota">Desde que começou</p>
        </div>
      </article>

      <article className="sim-card sim-resumo__card">
        <span className="sim-resumo__icone" aria-hidden="true">
          <Trophy size={26} strokeWidth={1.8} />
        </span>
        <div>
          <h2 className="sim-resumo__titulo">Melhor resultado</h2>
          <p className="sim-resumo__valor">
            {carregando ? "—" : `${melhorResultado}%`}
          </p>
          <p className="sim-resumo__nota">
            {carregando ? "Carregando resultados..." : melhorSimulado}
          </p>
        </div>
      </article>
    </section>
  );
}

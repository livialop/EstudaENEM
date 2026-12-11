import {
  MessageCircle,
  Globe2,
  Atom,
  Calculator,
} from "lucide-react";

export default function PerformanceCard({ desempenho, carregando, erro }) {
  const subjects = [
    {
      label: "Linguagens",
      value: desempenho?.por_area?.linguagens ?? 0,
      icon: MessageCircle,
    },
    {
      label: "Ciências Humanas",
      value: desempenho?.por_area?.["ciencias-humanas"] ?? 0,
      icon: Globe2,
    },
    {
      label: "Ciências da Natureza",
      value: desempenho?.por_area?.["ciencias-natureza"] ?? 0,
      icon: Atom,
    },
    {
      label: "Matemática",
      value: desempenho?.por_area?.matematica ?? 0,
      icon: Calculator,
    },
  ];

  const overall = desempenho?.aproveitamento;

  return (
    <section className="dash-card dash-performance">

      <h2>Desempenho geral</h2>

      <div className="dash-performance__body">
        <div
          className="dash-donut"
          style={{
            "--pct": overall,
          }}
        >
          <div className="dash-donut__hole">
            <strong>
              {carregando
                ? "..."
                : overall === undefined
                  ? "—"
                  : `${overall}%`}
            </strong>

            <small>
              de aproveitamento
            </small>

          </div>
        </div>

        <ul className="dash-performance__list">
          {subjects.map(
            ({ label, value, icon: Icon }) => (
              <li key={label}>
                <span className="dash-performance__label">
                  <Icon size={15} />
                  {label}
                </span>
                <span className="dash-performance__value">
                  {carregando ? "..." : desempenho ? `${value}%` : "—"}
                </span>
              </li>
            )
          )}
        </ul>
      </div>
      {erro && <p role="alert">{erro}</p>}
    </section>
  );
}
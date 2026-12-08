import { Calendar, ChevronDown } from "lucide-react";

export default function YearSelect({
  anos,
  value,
  onChange,
  title = "Ano ENEM",
  placeholder = "Selecione o ano",
}) {
  return (
    <section className="sel-section">
      <h2 className="sel-section__title">
        <Calendar size={16} />
        {title}
      </h2>

      <div className="sel-select">
        <Calendar size={16} className="sel-select__icon" />
        <select
          aria-label={title}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">{placeholder}</option>
          {anos.map((ano) => (
            <option key={ano.value} value={ano.value}>
              {ano.label}
            </option>
          ))}
        </select>
        <ChevronDown size={16} className="sel-select__chevron" />
      </div>
    </section>
  );
}
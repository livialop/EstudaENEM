import { useState } from "react";
import { BookOpenCheck, ClipboardList, Brain, Languages } from "lucide-react";
import CardSimulado from "./CardSimulado";

export default function SimuladosDisponiveis({
  simulados = [],
  onIniciar,
}) {
  const [mostrarTodos, setMostrarTodos] = useState(false);
  const simuladosVisiveis = mostrarTodos ? simulados : simulados.slice(0, 4);

  return (
    <section className="sim-card sim-disponiveis">
      <header className="sim-secao__cabecalho">
        <div>
          <h2 className="sim-secao__titulo">Simulados disponíveis</h2>
          <p className="sim-secao__subtitulo">
            Escolha um desafio e comece a treinar agora
          </p>
        </div>

        {simulados.length > 4 && (
          <button
            type="button"
            className="sim-link"
            onClick={() => setMostrarTodos((atual) => !atual)}
          >
            {mostrarTodos ? "Mostrar menos" : "Ver todos os simulados"}
            <span aria-hidden="true">›</span>
          </button>
        )}
      </header>

      <div className="sim-disponiveis__grade">
        {simuladosVisiveis.map((simulado) => (
          <CardSimulado
            key={simulado.id}
            {...simulado}
            onIniciar={() => onIniciar?.(simulado)}
          />
        ))}
        {simulados.length === 0 && (
          <p role="status">Nenhum simulado disponível no momento.</p>
        )}
      </div>
    </section>
  );
}

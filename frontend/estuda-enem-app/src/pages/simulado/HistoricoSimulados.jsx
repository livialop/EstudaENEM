import React from "react";

function classeNota(nota) {
  if (nota >= 80) return "sim-nota sim-nota--alta";
  if (nota >= 70) return "sim-nota sim-nota--media";
  return "sim-nota sim-nota--baixa";
}

export default function HistoricoSimulados({ historico = [] }) {
  return (
    <section className="sim-card sim-historico">
      <header className="sim-secao__cabecalho">
        <h2 className="sim-secao__titulo">Histórico de simulados</h2>
      </header>

      {historico.length === 0 ? (
        <p className="rq-estado p">Você ainda não realizou nenhum simulado.</p>
      ) : (
        <table className="sim-tabela">
          <thead>
            <tr>
              <th>Simulado</th>
              <th>Data</th>
              <th>Acertos</th>
              <th>Nota</th>
            </tr>
          </thead>
          <tbody>
            {historico.map((item) => (
              <tr key={item.id}>
                <td>{item.simulado}</td>
                <td>{item.data}</td>
                <td>{item.acertos}</td>
                <td>
                  <span className={classeNota(item.nota)}>{item.nota}%</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

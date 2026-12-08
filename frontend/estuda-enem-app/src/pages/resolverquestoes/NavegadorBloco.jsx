export default function NavegadorBloco({
  questoes,
  atual,
  respostas,
  marcadas,
  onIrPara,
  titulo = "Neste bloco",
  ariaLabel = "Questões deste bloco",
  contexto = "do bloco",
}) {
  return (
    <section className="sim-card rq-navegador" aria-label={ariaLabel}>
      <h2 className="rq-navegador__titulo">{titulo}</h2>

      <ol className="rq-navegador__lista">
        {questoes.map((questao, indice) => {
          const respondida = Boolean(respostas[questao.id]);
          const marcada = Boolean(marcadas[questao.id]);
          const ativa = indice === atual;

          const descricao = [
            `Questão ${indice + 1} ${contexto}`,
            respondida ? "respondida" : "em branco",
            marcada ? "marcada para revisão" : null,
            ativa ? "atual" : null,
          ]
            .filter(Boolean)
            .join(", ");

          return (
            <li key={questao.id}>
              <button
                type="button"
                className={
                  "rq-navegador__item" +
                  (ativa ? " rq-navegador__item--atual" : "") +
                  (respondida ? " rq-navegador__item--respondida" : "")
                }
                aria-label={descricao}
                aria-current={ativa ? "true" : undefined}
                onClick={() => onIrPara(indice)}
              >
                {indice + 1}
                {marcada && (
                  <span className="rq-navegador__flag" aria-hidden="true">
                    ⚑
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
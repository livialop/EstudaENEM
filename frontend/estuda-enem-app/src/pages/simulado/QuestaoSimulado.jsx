import { Bookmark, CircleAlert } from "lucide-react";
import Alternativa from "../resolverquestoes/Alternativa";
import ConteudoHtml from "../resolverquestoes/ConteudoHtml";

export default function QuestaoSimulado({
  questao,
  numero,
  ano,
  resposta,
  marcada,
  ehPrimeira,
  ehUltima,
  onSelecionar,
  onAnterior,
  onProxima,
  onMarcar,
}) {
  const alternativas = [...questao.alternativas].sort((a, b) =>
    String(a.letra).localeCompare(String(b.letra))
  );

  return (
    <>
      <div className="sp-instrucao">
        <p>
          <CircleAlert size={16} aria-hidden="true" />
          Leia atentamente o enunciado e responda à questão.
        </p>
        <button
          type="button"
          className="sp-marcar"
          onClick={onMarcar}
          aria-pressed={marcada}
        >
          <Bookmark size={14} />
          {marcada ? "Desmarcar questão" : "Marcar questão"}
        </button>
      </div>

      <section className="rq-card sp-questao" aria-labelledby={`questao-${questao.id}`}>
        <header className="rq-card__cabecalho">
          <h2 id={`questao-${questao.id}`} className="rq-card__numero">
            Questão {numero}
          </h2>
          <span className="rq-card__selo">ENEM {ano}</span>
          {marcada && <span className="rq-card__marcada">Marcada para revisão</span>}
        </header>

        {questao.titulo && (
          <p className="rq-card__titulo">{questao.titulo}</p>
        )}
        <ConteudoHtml
          html={questao.enunciado}
          className="rq-conteudo rq-card__enunciado"
        />
        <ConteudoHtml
          html={questao.introducao}
          className="rq-conteudo rq-card__introducao"
        />

        <div className="rq-alternativas" role="group" aria-label="Alternativas">
          {alternativas.map((alternativa) => {
            const escolhida = resposta === alternativa.letra;
            return (
              <Alternativa
                key={alternativa.letra}
                alternativa={alternativa}
                estado={escolhida ? "selecionada" : "neutro"}
                escolhida={escolhida}
                bloqueada={false}
                onSelecionar={onSelecionar}
              />
            );
          })}
        </div>

        <footer className="rq-rodape">
          <button
            type="button"
            className="sim-btn sim-btn--secundario"
            onClick={onAnterior}
            disabled={ehPrimeira}
          >
            <span aria-hidden="true">←</span> Questão anterior
          </button>
          <button
            type="button"
            className="sim-btn sim-btn--secundario"
            onClick={onProxima}
            disabled={ehUltima}
          >
            Próxima questão <span aria-hidden="true">→</span>
          </button>
        </footer>
      </section>
    </>
  );
}

import React from "react";
import ConteudoHtml from "../resolverquestoes/ConteudoHtml";

export default function QuestaoSimulado({ questao, numero, ano, resposta, marcada, onResponder, onMarcar, onAnterior, onProxima, ehUltima }) {
  return (
    <article className="rs-question">
      <header className="rs-question-head"><h2>Questão {numero}</h2><span>ENEM {ano}</span>{marcada && <em>Marcada para revisão</em>}</header>
      {questao.titulo && <p className="rs-question-title">{questao.titulo}</p>}
      <ConteudoHtml html={questao.enunciado} className="rs-enunciado" />
      <ConteudoHtml html={questao.introducao} className="rs-introducao" />
      <div className="rs-options" role="group" aria-label="Alternativas">
        {[...questao.alternativas].sort((a, b) => String(a.letra).localeCompare(String(b.letra))).map((alt) => (
          <button key={alt.letra} type="button" aria-pressed={resposta === alt.letra} onClick={() => onResponder(alt.letra)} className={`rs-option${resposta === alt.letra ? " selected" : ""}`}>
            <span className="rs-letter">{alt.letra}</span><span>{alt.texto && <ConteudoHtml como="span" html={alt.texto} />}{alt.img && <img src={alt.img} alt={`Alternativa ${alt.letra}`} />}</span>
          </button>
        ))}
      </div>
      <footer className="rs-footer">
        <button type="button" className="rs-button secondary" onClick={onAnterior} disabled={numero === 1}>Questão anterior</button>
        <button type="button" className={`rs-button ${marcada ? "flagged" : "secondary"}`} onClick={onMarcar}>{marcada ? "Desmarcar questão" : "Marcar questão"}</button>
        <button type="button" className="rs-button primary" onClick={onProxima}>{ehUltima ? "Finalizar simulado" : "Próxima questão"}</button>
      </footer>
    </article>
  );
}

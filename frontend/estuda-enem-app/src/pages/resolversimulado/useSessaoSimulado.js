import { useCallback, useEffect, useMemo, useState } from "react";
import { buscarQuestoes } from "../../utils/simuladoService";

export const TOTAL_QUESTOES_SIMULADO = 45;
export const DURACAO_SIMULADO_SEGUNDOS = 90 * 60;

function embaralhar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function useSessaoSimulado({ provaId, ano, disciplina }) {
  const [status, setStatus] = useState("carregando");
  const [erro, setErro] = useState("");
  const [questoes, setQuestoes] = useState([]);
  const [respostas, setRespostas] = useState({});
  const [marcadas, setMarcadas] = useState({});
  const [atual, setAtual] = useState(0);
  const [tempo, setTempo] = useState(DURACAO_SIMULADO_SEGUNDOS);
  const [finalizado, setFinalizado] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setStatus("carregando");
    buscarQuestoes({ provaId, ano, disciplina, signal: controller.signal })
      .then((dados) => {
        const unicas = Array.from(new Map((Array.isArray(dados) ? dados : [])
          .filter((q) => Array.isArray(q.alternativas) && q.alternativas.length)
          .filter((q) => !disciplina || q.disciplina === disciplina)
          .map((q) => [q.id, q])).values());
        const sorteadas = embaralhar(unicas).slice(0, TOTAL_QUESTOES_SIMULADO);
        setQuestoes(sorteadas);
        setStatus(sorteadas.length === TOTAL_QUESTOES_SIMULADO ? "pronto" : "insuficiente");
      })
      .catch((e) => {
        if (e.name === "AbortError") return;
        setErro(e.message || "Não foi possível carregar as questões.");
        setStatus("erro");
      });
    return () => controller.abort();
  }, [provaId, ano, disciplina]);

  const responder = useCallback((questaoId, letra) => {
    if (finalizado) return;
    setRespostas((estado) => ({ ...estado, [questaoId]: letra }));
  }, [finalizado]);
  const alternarMarcacao = useCallback((questaoId) => {
    setMarcadas((estado) => ({ ...estado, [questaoId]: !estado[questaoId] }));
  }, []);
  const finalizar = useCallback(() => setFinalizado(true), []);

  const respondidas = Object.keys(respostas).length;
  const questao = questoes[atual] ?? null;
  const estatisticas = useMemo(() => {
    const acertos = questoes.filter((q) => {
      const correta = q.alternativa_correta?.letra ?? q.alternativas?.find((a) => a.correta)?.letra;
      return correta && respostas[q.id] === correta;
    }).length;
    return { total: questoes.length, acertos, respondidas, emBranco: questoes.length - respondidas };
  }, [questoes, respostas, respondidas]);

  return {
    status, erro, questoes, questao, atual, setAtual, respostas, marcadas,
    responder, alternarMarcacao, respondidas, tempo, setTempo, finalizado,
    finalizar, estatisticas,
  };
}

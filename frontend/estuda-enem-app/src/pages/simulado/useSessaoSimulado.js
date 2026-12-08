import { useCallback, useEffect, useMemo, useState } from "react";
import { buscarQuestoes } from "../../utils/simuladoService";
import { calcularEstatisticas } from "../resolverquestoes/UseSessaoQuestoes";

function gerarSessaoId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();

  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (caractere) => {
    const aleatorio = Math.floor(Math.random() * 16);
    const valor = caractere === "x" ? aleatorio : (aleatorio & 0x3) | 0x8;
    return valor.toString(16);
  });
}

export function useSessaoSimulado({ ano, disciplina, habilitado = true }) {
  const [carregamento, setCarregamento] = useState(null);
  const [atual, setAtual] = useState(0);
  const [respostas, setRespostas] = useState({});
  const [marcadas, setMarcadas] = useState({});
  const [fase, setFase] = useState("prova");
  const [sessaoId, setSessaoId] = useState(gerarSessaoId);
  const [tentativa, setTentativa] = useState(0);

  const chave = JSON.stringify([ano, disciplina, habilitado, tentativa]);
  const resultado = carregamento?.chave === chave ? carregamento : null;
  const status = resultado?.status ?? "carregando";
  const erro = resultado?.erro ?? "";
  const questoes = useMemo(() => resultado?.questoes ?? [], [resultado]);
  const completo =
    questoes.length > 0 && Object.keys(respostas).length === questoes.length;
  const questao = questoes[atual] ?? null;

  useEffect(() => {
    if (!habilitado) return undefined;

    const controlador = new AbortController();
    buscarQuestoes({
      ano,
      disciplina: disciplina ?? undefined,
      idioma: "original",
      signal: controlador.signal,
    })
      .then((dados) => {
        if (controlador.signal.aborted) return;

        const validas = Array.isArray(dados)
          ? dados.filter(
              (item) =>
                Array.isArray(item.alternativas) && item.alternativas.length > 0
            )
          : [];
        const unicas = Array.from(
          new Map(validas.map((item) => [item.id, item])).values()
        ).sort((a, b) => a.numero - b.numero);

        setCarregamento({
          chave,
          status: unicas.length ? "pronto" : "vazio",
          questoes: unicas,
          erro: "",
        });
      })
      .catch((erroDaBusca) => {
        if (erroDaBusca.name === "AbortError") return;
        setCarregamento({
          chave,
          status: "erro",
          questoes: [],
          erro:
            erroDaBusca.message || "Não foi possível carregar o simulado.",
        });
      });

    return () => controlador.abort();
  }, [ano, chave, disciplina, habilitado, tentativa]);

  const selecionar = useCallback(
    (letra) => {
      if (!questao || fase !== "prova") return;
      setRespostas((anteriores) => ({
        ...anteriores,
        [questao.id]: letra,
      }));
    },
    [fase, questao]
  );

  const alternarMarcacao = useCallback(() => {
    if (!questao || fase !== "prova") return;
    setMarcadas((anteriores) => ({
      ...anteriores,
      [questao.id]: !anteriores[questao.id],
    }));
  }, [fase, questao]);

  const anterior = useCallback(() => {
    setAtual((indice) => Math.max(0, indice - 1));
  }, []);

  const proxima = useCallback(() => {
    setAtual((indice) => Math.min(questoes.length - 1, indice + 1));
  }, [questoes.length]);

  const irPara = useCallback(
    (indice) => {
      if (indice >= 0 && indice < questoes.length) setAtual(indice);
    },
    [questoes.length]
  );

  const finalizar = useCallback(() => {
    if (completo) setFase("final");
  }, [completo]);

  const tentarNovamente = useCallback(() => {
    setRespostas({});
    setMarcadas({});
    setAtual(0);
    setFase("prova");
    setSessaoId(gerarSessaoId());
  }, []);

  const recarregar = useCallback(() => {
    setTentativa((valor) => valor + 1);
  }, []);

  const estatisticas = useMemo(
    () => calcularEstatisticas(questoes, respostas),
    [questoes, respostas]
  );

  return {
    status,
    erro,
    questoes,
    questao,
    atual,
    respostas,
    marcadas,
    fase,
    sessaoId,
    respondidas: Object.keys(respostas).length,
    completo,
    estatisticas,
    selecionar,
    alternarMarcacao,
    anterior,
    proxima,
    irPara,
    finalizar,
    tentarNovamente,
    recarregar,
  };
}

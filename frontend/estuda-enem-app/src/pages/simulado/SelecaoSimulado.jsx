import { useEffect, useMemo, useState } from "react";
import SelectHeader from "../selecionarquest/SelectHeader";
import YearSelect from "../selecionarquest/YearSelect";
import AreaGrid from "../selecionarquest/AreaGrid";
import GoToQuestions from "../selecionarquest/GoToQuestions";
import { AREAS } from "../selecionarquest/areas";
import { buscarQuestoes } from "../../utils/simuladoService";

export default function SelecaoSimulado({
  provas,
  carregandoProvas,
  erroProvas,
  onIniciar,
}) {
  const [ano, setAno] = useState("");
  const [areaId, setAreaId] = useState(null);
  const [questoes, setQuestoes] = useState([]);
  const [erroQuestoes, setErroQuestoes] = useState("");
  const [carregandoQuestoes, setCarregandoQuestoes] = useState(false);

  useEffect(() => {
    if (!ano) return undefined;

    const controlador = new AbortController();
    buscarQuestoes({ ano, idioma: "original", signal: controlador.signal })
      .then(setQuestoes)
      .catch((erro) => {
        if (erro.name !== "AbortError") setErroQuestoes(erro.message);
      })
      .finally(() => {
        if (!controlador.signal.aborted) setCarregandoQuestoes(false);
      });

    return () => controlador.abort();
  }, [ano]);

  const anos = useMemo(
    () => provas.map((prova) => ({ value: prova.ano, label: String(prova.ano) })),
    [provas]
  );

  const totais = useMemo(() => {
    const resultado = {};
    AREAS.forEach((area) => {
      resultado[area.id] = area.disciplina
        ? questoes.filter((questao) => questao.disciplina === area.disciplina)
            .length
        : questoes.length;
    });
    return resultado;
  }, [questoes]);

  const areasDisponiveis = useMemo(
    () => AREAS.filter((area) => totais[area.id] > 0),
    [totais]
  );

  function selecionarAno(novoAno) {
    setAno(novoAno);
    setAreaId(null);
    setQuestoes([]);
    setErroQuestoes("");
    setCarregandoQuestoes(Boolean(novoAno));
  }

  function iniciarSimulado() {
    const area = AREAS.find((item) => item.id === areaId);
    if (!area || !totais[areaId] || carregandoQuestoes || erroQuestoes) return;

    onIniciar({
      ano,
      disciplina: area.disciplina ?? "todas",
    });
  }

  return (
    <section id="selecionar-simulado" className="sim-card sim-selecao">
      <SelectHeader
        title="Escolha seu simulado"
        description="Selecione o ano e a área da prova que deseja realizar."
      />

      <div className="sel-body">
        <YearSelect
          anos={anos}
          value={ano}
          onChange={selecionarAno}
          title="Ano da prova"
          placeholder="Selecione o ano do ENEM"
        />

        {carregandoProvas && <p role="status">Carregando simulados...</p>}
        {erroProvas && (
          <p className="sel-error" role="alert">
            {erroProvas}
          </p>
        )}
        {!carregandoProvas && !erroProvas && provas.length === 0 && (
          <p role="status">Nenhum simulado disponível no momento.</p>
        )}

        {ano && (
          <>
            {carregandoQuestoes && (
              <p role="status">Carregando questões disponíveis...</p>
            )}

            {erroQuestoes && (
              <p className="sel-error" role="alert">
                {erroQuestoes}
              </p>
            )}

            {!carregandoQuestoes && !erroQuestoes && (
              <>
                {areasDisponiveis.length > 0 ? (
                  <AreaGrid
                    areas={areasDisponiveis}
                    totais={totais}
                    selecionada={areaId}
                    onSelect={setAreaId}
                  />
                ) : (
                  <p role="status">
                    Não há questões disponíveis para esse ano.
                  </p>
                )}
              </>
            )}
          </>
        )}

        <GoToQuestions
          disabled={
            !ano ||
            !areaId ||
            !totais[areaId] ||
            carregandoQuestoes ||
            Boolean(erroProvas || erroQuestoes)
          }
          onClick={iniciarSimulado}
          label="Iniciar simulado"
        />
      </div>
    </section>
  );
}

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Clock3 } from "lucide-react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import "../styles/Simulado.css";
import "../styles/ResolverQuestoes.css";
import NavBar from "../components/NavBar";
import { AREAS } from "./selecionarquest/areas";
import { rotuloArea } from "./resolverquestoes/constantes";
import PainelProva from "./resolverquestoes/PainelProva";
import ProgressoProva from "./resolverquestoes/ProgressoProva";
import NavegadorBloco from "./resolverquestoes/NavegadorBloco";
import ResultadoFinal from "./resolverquestoes/ResultadoFinal";
import EstadoMensagem from "./resolverquestoes/EstadoMensagem";
import QuestaoSimulado from "./simulado/QuestaoSimulado";
import { useSessaoSimulado } from "./simulado/useSessaoSimulado";
import { useAuth } from "./areausuario/AuthContext";
import { salvarResultadoSimulado } from "../utils/simuladoService";

export default function SimuladoProva() {
  const { ano, area: areaId } = useParams();
  const area = AREAS.find((item) => item.id === areaId);

  if (!/^\d{4}$/.test(ano ?? "") || !area) {
    return <Navigate to="/simulados" replace />;
  }

  return (
    <ProvaSimulado
      key={`${ano}-${areaId}`}
      ano={ano}
      disciplina={area.disciplina}
    />
  );
}

function ProvaSimulado({ ano, disciplina }) {
  const { token, isAuthenticated, isLoading, logout } = useAuth();
  const navigate = useNavigate();
  const sessao = useSessaoSimulado({
    ano,
    disciplina,
    habilitado: isAuthenticated,
  });
  const [salvamento, setSalvamento] = useState(null);
  const ultimoEnvioRef = useRef(null);
  const duracaoSegundos = disciplina ? 90 * 60 : 5.5 * 60 * 60;

  const salvarResultado = useCallback(async () => {
    if (!token) {
      setSalvamento({
        sessaoId: sessao.sessaoId,
        status: "erro",
        erro: "Não foi possível identificar sua sessão.",
      });
      return;
    }

    setSalvamento({ sessaoId: sessao.sessaoId, status: "salvando" });
    try {
      await salvarResultadoSimulado(token, {
        sessao_id: sessao.sessaoId,
        ano: Number(ano),
        disciplina: disciplina ?? "todas",
        respostas: Object.entries(sessao.respostas).map(
          ([questaoId, resposta]) => ({
            questao_id: Number(questaoId),
            resposta,
          })
        ),
      });
      setSalvamento({ sessaoId: sessao.sessaoId, status: "salvo" });
    } catch (erro) {
      setSalvamento({
        sessaoId: sessao.sessaoId,
        status: "erro",
        erro: erro.message,
      });
    }
  }, [ano, disciplina, sessao.respostas, sessao.sessaoId, token]);

  useEffect(() => {
    if (
      sessao.fase !== "final" ||
      sessao.status !== "pronto" ||
      ultimoEnvioRef.current === sessao.sessaoId
    ) {
      return;
    }

    ultimoEnvioRef.current = sessao.sessaoId;
    salvarResultado();
  }, [
    salvarResultado,
    sessao.fase,
    sessao.sessaoId,
    sessao.status,
  ]);

  if (isLoading) {
    return <div style={{ padding: 24, textAlign: "center" }}>Carregando...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  function abandonar() {
    if (window.confirm("Deseja abandonar o simulado? Seu progresso será perdido.")) {
      navigate("/simulados");
    }
  }

  function finalizarSimulado() {
    if (!sessao.completo) return;
    if (
      window.confirm(
        "Deseja finalizar e corrigir o simulado? Não será possível alterar as respostas."
      )
    ) {
      sessao.finalizar();
    }
  }

  function renderConteudo() {
    if (sessao.status === "carregando") {
      return <EstadoMensagem tipo="carregando" />;
    }

    if (sessao.status === "erro") {
      return (
        <EstadoMensagem
          tipo="erro"
          mensagem={sessao.erro}
          onTentarNovamente={sessao.recarregar}
          onVoltar={() => navigate("/simulados")}
        />
      );
    }

    if (sessao.status === "vazio") {
      return <EstadoMensagem tipo="vazio" onVoltar={() => navigate("/simulados")} />;
    }

    if (sessao.fase === "final") {
      return (
        <ResultadoFinal
          estatisticas={sessao.estatisticas}
          questoes={sessao.questoes}
          respostas={sessao.respostas}
          salvamento={
            salvamento?.sessaoId === sessao.sessaoId ? salvamento : null
          }
          onSalvarNovamente={salvarResultado}
          onTentarNovamente={sessao.tentarNovamente}
          onNovaSelecao={() => navigate("/simulados")}
          onVoltarInicio={() => navigate("/areainicial")}
        />
      );
    }

    return (
      <QuestaoSimulado
        questao={sessao.questao}
        numero={sessao.atual + 1}
        ano={ano}
        resposta={sessao.respostas[sessao.questao.id]}
        marcada={Boolean(sessao.marcadas[sessao.questao.id])}
        ehPrimeira={sessao.atual === 0}
        ehUltima={sessao.atual === sessao.questoes.length - 1}
        onSelecionar={sessao.selecionar}
        onAnterior={sessao.anterior}
        onProxima={sessao.proxima}
        onMarcar={sessao.alternarMarcacao}
      />
    );
  }

  const mostrarProva = sessao.status === "pronto" && sessao.fase === "prova";

  return (
    <>
      <NavBar />
      <div
        className={`rq-layout sp-layout${mostrarProva ? "" : " rq-layout--sem-lateral"}`}
      >
        {mostrarProva && (
          <aside className="rq-lateral">
            <PainelProva
              titulo={`Prova ENEM ${ano}`}
              area={rotuloArea(disciplina)}
              posicao={sessao.atual + 1}
              total={sessao.questoes.length}
              onAbandonar={abandonar}
            />

            <TempoProva
              key={sessao.sessaoId}
              duracao={duracaoSegundos}
              ativo={mostrarProva}
            />

            <ProgressoProva
              respondidas={sessao.respondidas}
              total={sessao.questoes.length}
            />

            <NavegadorBloco
              questoes={sessao.questoes}
              atual={sessao.atual}
              respostas={sessao.respostas}
              marcadas={sessao.marcadas}
              onIrPara={sessao.irPara}
              titulo="Navegação da prova"
              ariaLabel="Questões do simulado"
              contexto="do simulado"
            />

            <div className="sp-finalizar">
              <button
                type="button"
                className="sim-btn sim-btn--primario sim-btn--bloco"
                disabled={!sessao.completo}
                onClick={finalizarSimulado}
              >
                Finalizar simulado
              </button>
              {!sessao.completo && (
                <p role="status">
                  Responda todas as questões para finalizar (
                  {sessao.respondidas}/{sessao.questoes.length}).
                </p>
              )}
            </div>

            <button type="button" className="rq-sair" onClick={logout}>
              <span aria-hidden="true">⎋</span> Sair
            </button>
          </aside>
        )}

        <main className="rq-principal">{renderConteudo()}</main>
      </div>
    </>
  );
}

function TempoProva({ duracao, ativo }) {
  const [inicio] = useState(() => Date.now());
  const [agora, setAgora] = useState(inicio);
  const duracaoSegundos = duracao;

  useEffect(() => {
    if (!ativo) return undefined;

    const intervalo = window.setInterval(() => setAgora(Date.now()), 1000);
    return () => window.clearInterval(intervalo);
  }, [ativo]);

  const decorrido = Math.floor((agora - inicio) / 1000);
  const percentual = Math.min(100, Math.round((decorrido / duracaoSegundos) * 100));
  const formatarTempo = (totalSegundos) => {
    const horas = Math.floor(totalSegundos / 3600);
    const minutos = Math.floor((totalSegundos % 3600) / 60);
    const segundos = totalSegundos % 60;
    return [horas, minutos, segundos]
      .map((valor) => String(valor).padStart(2, "0"))
      .join(":");
  };

  return (
    <section className="sim-card sp-tempo" aria-label="Tempo de prova">
      <h2>
        <Clock3 size={15} aria-hidden="true" />
        Tempo de prova
      </h2>
      <strong role="timer">{formatarTempo(decorrido)}</strong>
      <span>de {formatarTempo(duracaoSegundos)}</span>
      <div className="sp-tempo__barra">
        <div style={{ width: `${percentual}%` }} />
      </div>
      <p>{percentual}% do tempo total</p>
    </section>
  );
}

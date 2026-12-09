from sqlmodel import Session

from ..domain_exceptions import (
    ProvaNaoEncontrada,
    QuestoesSimuladoNaoEncontradas,
    RespostasDuplicadas,
    RespostasSimuladoInvalidas,
    SessaoSimuladoConflitante,
)
from ..dto.simuladoDto import (
    AlternativaResponse,
    ProvaDisponivelResponse,
    QuestaoResponse,
    RegistrarSimuladoInput,
    SimuladoResultadoResponse,
)
from ..repositories.simulado_repository import (
    buscar_prova_por_ano,
    buscar_provas_disponiveis,
    buscar_questoes,
    buscar_questoes_para_simulado,
    buscar_resultado_por_sessao,
    buscar_resultados_usuario,
    salvar_resultado_simulado,
)
from models.model import SimuladoResultado


def listar_provas_disponiveis(
    session: Session,
) -> list[ProvaDisponivelResponse]:
    return [
        ProvaDisponivelResponse(id=prova_id, ano=ano, total_questoes=total)
        for prova_id, ano, total in buscar_provas_disponiveis(session)
    ]


def _resultado_response(
    resultado: SimuladoResultado,
    ano: int,
) -> SimuladoResultadoResponse:
    if resultado.id is None:
        raise RuntimeError("O resultado do simulado não possui identificador.")

    return SimuladoResultadoResponse(
        id=resultado.id,
        ano=ano,
        disciplina=resultado.disciplina,
        total_questoes=resultado.total_questoes,
        acertos=resultado.acertos,
        percentual=resultado.percentual,
        data_conclusao=resultado.data_conclusao,
    )


def listar_resultados_usuario(
    session: Session,
    usuario_id: int,
) -> list[SimuladoResultadoResponse]:
    return [
        _resultado_response(resultado, ano)
        for resultado, ano in buscar_resultados_usuario(session, usuario_id)
        if resultado.id is not None
    ]


def registrar_resultado_usuario(
    session: Session,
    usuario_id: int,
    dados: RegistrarSimuladoInput,
) -> SimuladoResultadoResponse:
    prova = buscar_prova_por_ano(session, dados.ano)
    if prova is None or prova.id is None:
        raise ProvaNaoEncontrada("Prova não encontrada.")

    sessao_id = str(dados.sessao_id)
    resultado_existente = buscar_resultado_por_sessao(
        session,
        usuario_id,
        sessao_id,
    )
    if resultado_existente:
        if (
            resultado_existente.prova_id != prova.id
            or resultado_existente.disciplina != dados.disciplina
        ):
            raise SessaoSimuladoConflitante(
                "O identificador da sessão já foi usado em outro simulado."
            )
        return _resultado_response(resultado_existente, dados.ano)

    questoes = buscar_questoes_para_simulado(
        session,
        prova_id=prova.id,
        disciplina=dados.disciplina,
    )
    if not questoes:
        raise QuestoesSimuladoNaoEncontradas(
            "Não há questões disponíveis para essa seleção."
        )

    respostas = {
        resposta.questao_id: resposta.resposta for resposta in dados.respostas
    }
    if len(respostas) != len(dados.respostas):
        raise RespostasDuplicadas(
            "Há respostas duplicadas para a mesma questão."
        )

    ids_validos = {questao.id for questao in questoes}
    if not set(respostas).issubset(ids_validos):
        raise RespostasSimuladoInvalidas(
            "Uma ou mais respostas não pertencem ao simulado selecionado."
        )

    acertos = sum(
        respostas.get(questao.id) == questao.resposta
        for questao in questoes
    )
    total_questoes = len(questoes)
    resultado = salvar_resultado_simulado(
        session,
        SimuladoResultado(
            usuario_id=usuario_id,
            prova_id=prova.id,
            sessao_id=sessao_id,
            disciplina=dados.disciplina,
            total_questoes=total_questoes,
            acertos=acertos,
            percentual=round(acertos / total_questoes * 100),
        ),
    )
    return _resultado_response(resultado, dados.ano)


def listar_questoes_simulado(
    session: Session,
    prova_id: int | None = None,
    ano: int | None = None,
    disciplina: str | None = None,
    idioma: str | None = None,
) -> list[QuestaoResponse]:
    questoes = buscar_questoes(
        session=session,
        prova_id=prova_id,
        disciplina=disciplina,
        idioma=idioma,
        ano=ano,
    )
    resposta = []
    for questao in questoes:
        alternativas = [
            AlternativaResponse(
                letra=alternativa.letra,
                texto=alternativa.texto,
                img=alternativa.arquivo,
                correta=alternativa.correta,
            )
            for alternativa in sorted(questao.alternativas, key=lambda item: item.letra)
        ]
        alternativa_correta = next(
            (
                alternativa
                for alternativa in alternativas
                if alternativa.letra == questao.resposta or alternativa.correta
            ),
            None,
        )
        resposta.append(
            QuestaoResponse(
                id=questao.id,
                titulo=questao.titulo,
                numero=questao.numero,
                disciplina=questao.disciplina,
                idioma=questao.idioma,
                introducao=questao.introducao,
                enunciado=questao.enunciado,
                alternativas=alternativas,
                alternativa_correta=alternativa_correta,
            )
        )
    return resposta

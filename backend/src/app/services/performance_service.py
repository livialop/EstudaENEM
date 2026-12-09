from ..repositories.simulado_repository import buscar_resultados_usuario
from ..dto.usuariosDto import DesempenhoResponse, EvolucaoDesempenho
from sqlmodel import Session


AREAS = ("linguagens", "ciencias-humanas", "ciencias-natureza", "matematica")


def obter_desempenho_usuario(
    session: Session,
    usuario_id: int,
) -> DesempenhoResponse:
    resultados = buscar_resultados_usuario(session, usuario_id)
    total_questoes = sum(resultado.total_questoes for resultado, _ in resultados)
    acertos = sum(resultado.acertos for resultado, _ in resultados)
    desempenho_por_area: dict[str, list[int]] = {
        area: [0, 0] for area in AREAS
    }

    for resultado, _ in resultados:
        if resultado.disciplina in desempenho_por_area:
            acumulado = desempenho_por_area[resultado.disciplina]
            acumulado[0] += resultado.acertos
            acumulado[1] += resultado.total_questoes

    evolucao = [
        EvolucaoDesempenho(label=str(ano), percentual=resultado.percentual)
        for resultado, ano in reversed(resultados)
    ]

    return DesempenhoResponse(
        aproveitamento=round(acertos / total_questoes * 100) if total_questoes else 0,
        questoes_respondidas=total_questoes,
        acertos=acertos,
        erros=total_questoes - acertos,
        tempo_estudo_minutos=0,
        evolucao=evolucao,
        por_area={
            area: round(acertos_area / total_area * 100) if total_area else 0
            for area, (acertos_area, total_area) in desempenho_por_area.items()
        },
    )

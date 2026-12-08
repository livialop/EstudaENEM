from sqlalchemy import func
from sqlmodel import Session, select

from models.model import Provas, Questoes, SimuladoResultado


def buscar_questoes(
    session: Session,
    prova_id: int | None = None,
    disciplina: str | None = None,
    idioma: str | None = None,
    ano: int | None = None,
) -> list[Questoes]:
    consulta = select(Questoes).order_by(Questoes.numero)

    if prova_id is not None:
        consulta = consulta.where(Questoes.prova_id == prova_id)

    if ano is not None:
        consulta = consulta.join(Provas).where(Provas.ano == ano)

    if disciplina is not None:
        consulta = consulta.where(Questoes.disciplina == disciplina)

    if idioma is not None:
        if idioma == "original":
            consulta = consulta.where(Questoes.idioma.is_(None))
        else:
            consulta = consulta.where(Questoes.idioma == idioma)

    return list(session.exec(consulta).all())


def buscar_provas_disponiveis(
    session: Session,
) -> list[tuple[int, int, int]]:
    consulta = (
        select(Provas.id, Provas.ano, func.count(Questoes.id))
        .join(Questoes)
        .where(Questoes.alternativas.any())
        .where(Questoes.idioma.is_(None))
        .group_by(Provas.id, Provas.ano)
        .order_by(Provas.ano.desc())
    )
    return list(session.exec(consulta).all())


def buscar_resultados_usuario(
    session: Session,
    usuario_id: int,
) -> list[tuple[SimuladoResultado, int]]:
    consulta = (
        select(SimuladoResultado, Provas.ano)
        .join(Provas, SimuladoResultado.prova_id == Provas.id)
        .where(SimuladoResultado.usuario_id == usuario_id)
        .order_by(SimuladoResultado.data_conclusao.desc())
    )
    return list(session.exec(consulta).all())
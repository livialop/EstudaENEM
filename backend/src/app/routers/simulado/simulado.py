from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from ...dto.simuladoDto import (
	AlternativaResponse,
	RegistrarSimuladoInput,
	ProvaDisponivelResponse,
	QuestaoResponse,
	SimuladoResultadoResponse,
)
from ...repositories.simulado_repository import (
	buscar_provas_disponiveis,
	buscar_resultados_usuario,
	buscar_questoes,
)
from database.database import get_session
from models.model import Provas, Questoes, SimuladoResultado, Usuario
from ..auth.auth import get_usuario_logado


simulado_router = APIRouter(prefix="/simulado", tags=["Simulado"])


@simulado_router.get("/provas", response_model=list[ProvaDisponivelResponse])
def listar_provas_disponiveis(
	session: Session = Depends(get_session),
) -> list[ProvaDisponivelResponse]:
	return [
		ProvaDisponivelResponse(id=prova_id, ano=ano, total_questoes=total)
		for prova_id, ano, total in buscar_provas_disponiveis(session)
	]


@simulado_router.get(
	"/resultados",
	response_model=list[SimuladoResultadoResponse],
)
def listar_resultados_usuario(
	session: Session = Depends(get_session),
	usuario: Usuario = Depends(get_usuario_logado),
) -> list[SimuladoResultadoResponse]:
	if usuario.id is None:
		raise HTTPException(
			status_code=status.HTTP_401_UNAUTHORIZED,
			detail="Usuário não autenticado.",
		)

	return [
		SimuladoResultadoResponse(
			id=resultado.id,
			ano=ano,
			disciplina=resultado.disciplina,
			total_questoes=resultado.total_questoes,
			acertos=resultado.acertos,
			percentual=resultado.percentual,
			data_conclusao=resultado.data_conclusao,
		)
		for resultado, ano in buscar_resultados_usuario(session, usuario.id)
		if resultado.id is not None
	]


@simulado_router.post(
	"/resultados",
	response_model=SimuladoResultadoResponse,
	status_code=status.HTTP_201_CREATED,
)
def registrar_resultado_usuario(
	dados: RegistrarSimuladoInput,
	session: Session = Depends(get_session),
	usuario: Usuario = Depends(get_usuario_logado),
) -> SimuladoResultadoResponse:
	if usuario.id is None:
		raise HTTPException(
			status_code=status.HTTP_401_UNAUTHORIZED,
			detail="Usuário não autenticado.",
		)

	prova = session.exec(
		select(Provas).where(Provas.ano == dados.ano)
	).first()
	if prova is None or prova.id is None:
		raise HTTPException(
			status_code=status.HTTP_404_NOT_FOUND,
			detail="Prova não encontrada.",
		)

	sessao_id = str(dados.sessao_id)
	resultado_existente = session.exec(
		select(SimuladoResultado).where(
			SimuladoResultado.usuario_id == usuario.id,
			SimuladoResultado.sessao_id == sessao_id,
		)
	).first()
	if resultado_existente:
		if (
			resultado_existente.prova_id != prova.id
			or resultado_existente.disciplina != dados.disciplina
		):
			raise HTTPException(
				status_code=status.HTTP_409_CONFLICT,
				detail="O identificador da sessão já foi usado em outro simulado.",
			)

		return SimuladoResultadoResponse(
			id=resultado_existente.id,
			ano=dados.ano,
			disciplina=resultado_existente.disciplina,
			total_questoes=resultado_existente.total_questoes,
			acertos=resultado_existente.acertos,
			percentual=resultado_existente.percentual,
			data_conclusao=resultado_existente.data_conclusao,
		)

	consulta_questoes = (
		select(Questoes)
		.where(Questoes.prova_id == prova.id)
		.where(Questoes.alternativas.any())
		.where(Questoes.idioma.is_(None))
	)
	if dados.disciplina != "todas":
		consulta_questoes = consulta_questoes.where(
			Questoes.disciplina == dados.disciplina
		)
	questoes = list(session.exec(consulta_questoes).all())
	if not questoes:
		raise HTTPException(
			status_code=status.HTTP_404_NOT_FOUND,
			detail="Não há questões disponíveis para essa seleção.",
		)

	respostas = {resposta.questao_id: resposta.resposta for resposta in dados.respostas}
	if len(respostas) != len(dados.respostas):
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail="Há respostas duplicadas para a mesma questão.",
		)

	ids_validos = {questao.id for questao in questoes}
	if not set(respostas).issubset(ids_validos):
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail="Uma ou mais respostas não pertencem ao simulado selecionado.",
		)

	acertos = sum(
		respostas.get(questao.id) == questao.resposta
		for questao in questoes
	)
	total_questoes = len(questoes)
	percentual = round(acertos / total_questoes * 100)

	resultado = SimuladoResultado(
		usuario_id=usuario.id,
		prova_id=prova.id,
		sessao_id=sessao_id,
		disciplina=dados.disciplina,
		total_questoes=total_questoes,
		acertos=acertos,
		percentual=percentual,
	)
	session.add(resultado)
	session.commit()
	session.refresh(resultado)

	return SimuladoResultadoResponse(
		id=resultado.id,
		ano=dados.ano,
		disciplina=resultado.disciplina,
		total_questoes=resultado.total_questoes,
		acertos=resultado.acertos,
		percentual=resultado.percentual,
		data_conclusao=resultado.data_conclusao,
	)


@simulado_router.get("", response_model=list[QuestaoResponse])
def listar_questoes(
	prova_id: int | None = None,
	ano: int | None = None,
	disciplina: str | None = None,
	idioma: str | None = None,
	session: Session = Depends(get_session),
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

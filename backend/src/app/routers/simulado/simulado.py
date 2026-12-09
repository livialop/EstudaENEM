from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session

from ...domain_exceptions import (
	ProvaNaoEncontrada,
	QuestoesSimuladoNaoEncontradas,
	RespostasDuplicadas,
	RespostasSimuladoInvalidas,
	SessaoSimuladoConflitante,
)
from ...dto.simuladoDto import (
	ProvaDisponivelResponse,
	QuestaoResponse,
	RegistrarSimuladoInput,
	SimuladoResultadoResponse,
)
from ...services.simulado_service import (
	listar_provas_disponiveis as obter_provas_disponiveis,
	listar_questoes_simulado,
	listar_resultados_usuario as obter_resultados_usuario,
	registrar_resultado_usuario as salvar_resultado_usuario,
)
from database.database import get_session
from models.model import Usuario
from ..auth.auth import get_usuario_logado


simulado_router = APIRouter(prefix="/simulado", tags=["Simulado"])


def _usuario_id(usuario: Usuario) -> int:
	if usuario.id is None:
		raise HTTPException(
			status_code=status.HTTP_401_UNAUTHORIZED,
			detail="Usuário não autenticado.",
		)
	return usuario.id


@simulado_router.get("/provas", response_model=list[ProvaDisponivelResponse])
def listar_provas_disponiveis(
	session: Session = Depends(get_session),
) -> list[ProvaDisponivelResponse]:
	return obter_provas_disponiveis(session)


@simulado_router.get(
	"/resultados",
	response_model=list[SimuladoResultadoResponse],
)
def listar_resultados_usuario(
	session: Session = Depends(get_session),
	usuario: Usuario = Depends(get_usuario_logado),
) -> list[SimuladoResultadoResponse]:
	return obter_resultados_usuario(session, _usuario_id(usuario))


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
	try:
		return salvar_resultado_usuario(
			session,
			_usuario_id(usuario),
			dados,
		)
	except ProvaNaoEncontrada as error:
		raise HTTPException(
			status_code=status.HTTP_404_NOT_FOUND,
			detail=str(error),
		) from error
	except QuestoesSimuladoNaoEncontradas as error:
		raise HTTPException(
			status_code=status.HTTP_404_NOT_FOUND,
			detail=str(error),
		) from error
	except RespostasDuplicadas as error:
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail=str(error),
		) from error
	except RespostasSimuladoInvalidas as error:
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail=str(error),
		) from error
	except SessaoSimuladoConflitante as error:
		raise HTTPException(
			status_code=status.HTTP_409_CONFLICT,
			detail=str(error),
		) from error


@simulado_router.get("", response_model=list[QuestaoResponse])
def listar_questoes(
	prova_id: int | None = None,
	ano: int | None = None,
	disciplina: str | None = None,
	idioma: str | None = None,
	session: Session = Depends(get_session),
) -> list[QuestaoResponse]:
	return listar_questoes_simulado(
		session=session,
		prova_id=prova_id,
		ano=ano,
		disciplina=disciplina,
		idioma=idioma,
	)

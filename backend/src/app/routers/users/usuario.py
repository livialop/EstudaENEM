from ...services.user_service import atualizar_usuario_service, inativar_usuario_service
from ...services.performance_service import obter_desempenho_usuario
from ...dto.usuariosDto import DesempenhoResponse, UsuarioResponse, UsuarioUpdate
from ...domain_exceptions import PermissaoNegada, UsuarioNaoEncontrado
from app.routers.auth.auth import get_usuario_logado
from database.database import get_session
from models.model import Usuario

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session


usuario_router = APIRouter(prefix="/usuarios", tags=["Usuario"])


def _usuario_id(usuario: Usuario) -> int:
	if usuario.id is None:
		raise HTTPException(
			status_code=status.HTTP_401_UNAUTHORIZED,
			detail="Usuário não autenticado.",
		)
	return usuario.id


@usuario_router.get("/me", response_model=UsuarioResponse)
def get_usuario_atual(
	usuario: Usuario = Depends(get_usuario_logado)
) -> Usuario:
	"""Retorna os dados do usuário autenticado"""
	return usuario


@usuario_router.get("/me/desempenho", response_model=DesempenhoResponse)
def get_desempenho_usuario(
	session: Session = Depends(get_session),
	usuario: Usuario = Depends(get_usuario_logado),
) -> DesempenhoResponse:
	return obter_desempenho_usuario(session, _usuario_id(usuario))


@usuario_router.patch("/me", response_model=UsuarioResponse)
def atualizar_usuario(
	dados: UsuarioUpdate,
	session: Session = Depends(get_session),
	usuario: Usuario = Depends(get_usuario_logado),
):
	"""Atualiza informações do usuário autenticado. Não permite alterar o email"""
	return atualizar_usuario_service(
		dados=dados,
		usuario=usuario,
		session=session
	)	


@usuario_router.patch("/inativar/{email}", status_code=status.HTTP_204_NO_CONTENT)
def inativar_usuario(
	email: str,
	session: Session = Depends(get_session),
	usuario_logado: Usuario = Depends(get_usuario_logado),
):

	#TODO: depois que inativa, o usuario deve se deslogar automaticamente e nao deve conseguir logar mais
	"""Inativa o usuário pelo email"""
	try:
		inativar_usuario_service(
			email=email,
			usuario=usuario_logado,
			session=session
		)
	except PermissaoNegada as error:
		raise HTTPException(
			status_code=status.HTTP_403_FORBIDDEN,
			detail=str(error),
		) from error
	except UsuarioNaoEncontrado as error:
		raise HTTPException(
			status_code=status.HTTP_404_NOT_FOUND,
			detail=str(error),
		) from error
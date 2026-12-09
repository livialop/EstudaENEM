from fastapi.security import OAuth2PasswordRequestForm, OAuth2PasswordBearer
from fastapi import APIRouter, Depends, HTTPException, Response, status

from ...dto.authDto import UsuarioCreate, LoginResponse
from ...dto.usuariosDto import UsuarioResponse
from ...domain_exceptions import (
    CredenciaisInvalidas,
    EmailJaCadastrado,
    UsuarioNaoAutenticado,
)
from database.database import get_session
from models.model import Usuario
from typing import Annotated
from sqlmodel import Session


from ...services.auth_service import cadastrar_user, autenticar_usuario, pegar_user_autenticado
from ...security.jwt import create_access_token


auth_router = APIRouter(prefix="/auth", tags=["Auth"])
token_schema = OAuth2PasswordBearer(tokenUrl="/auth/login")


@auth_router.post("/cadastro", response_model=UsuarioResponse)
def cadastrar_usuario(
    usuario: UsuarioCreate, 
    session: Session = Depends(get_session)
) -> Usuario:
    '''Rota de cadastro de novos usuários'''

    try:
        return cadastrar_user(dados=usuario, session=session)
    except EmailJaCadastrado as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        ) from error



@auth_router.post("/login", response_model=LoginResponse)
def login_usuario(
    response: Response,
    session: Session = Depends(get_session), 
    form: OAuth2PasswordRequestForm = Depends()
) -> dict:
    '''Rota de login com JWT'''

    try:
        usuario = autenticar_usuario(
            email=form.username,
            senha=form.password,
            session=session
        )
    except CredenciaisInvalidas as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        ) from error

    access_token = create_access_token(
        data={"sub": usuario.email}
    )

    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=False, # pq eu uso http no localhost
        samesite="lax",
        max_age=1800
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }

def get_usuario_logado(
        token: Annotated[str, Depends(token_schema)], 
        session: Session = Depends(get_session)
):
    try:
        return pegar_user_autenticado(token=token, session=session)
    except UsuarioNaoAutenticado as error:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(error),
            headers={"WWW-Authenticate": "Bearer"},
        ) from error


# @auth_router.post("/logout")
# def logout_usuario(

# )

# def get_usuario_logado(
#         access_token: str | None = Cookie(default=None, alias="access_token"), 
#         session: Session = Depends(get_session)
# ):
#     if not access_token:
#         raise
    
#     return pegar_user_autenticado(
#         token=token, 
#         session=session
#     )    
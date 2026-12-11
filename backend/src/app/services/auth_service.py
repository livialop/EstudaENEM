from sqlmodel import Session

from ..repositories.user_repository import (
    criar_user, buscar_por_email
)

from ..dto.authDto import UsuarioCreate
from ..security.jwt import decode_access_token
from ..domain_exceptions import (
    CredenciaisInvalidas,
    EmailJaCadastrado,
    UsuarioNaoAutenticado,
)
from models.model import Usuario
from pwdlib import PasswordHash

import jwt


# No service ficam as regras de negócio

password_hash = PasswordHash.recommended()

def cadastrar_user(
        dados: UsuarioCreate,
        session: Session
) -> Usuario:

    usuario_existe = buscar_por_email(
        email=dados.email,
        session=session
    )

    if usuario_existe:
        raise EmailJaCadastrado("E-mail já cadastrado.")

    senha_hash = password_hash.hash(dados.senha)

    return criar_user(
        nome=dados.nome,
        email=dados.email,
        senha_hash=senha_hash,
        session=session
    )


def autenticar_usuario(
        email: str, 
        senha: str, 
        session: Session
) -> Usuario:

    usuario = buscar_por_email(
        email=email,
        session=session
    )

    if not usuario:
        raise CredenciaisInvalidas("Credenciais inválidas.")

    if not password_hash.verify(
        senha, usuario.senha_hash
    ):
        raise CredenciaisInvalidas("Credenciais inválidas.")

    return usuario



def pegar_user_autenticado(
        token: str,
        session: Session
) -> Usuario:
    try:
        payload = decode_access_token(token)
    except jwt.PyJWTError as error:
        raise UsuarioNaoAutenticado("Sem permissão.") from error

    email = payload.get("sub")
    if not email:
        raise UsuarioNaoAutenticado("Sem permissão.")

    usuario = buscar_por_email(email=email, session=session)
    if not usuario:
        raise UsuarioNaoAutenticado("Sem permissão.")

    return usuario

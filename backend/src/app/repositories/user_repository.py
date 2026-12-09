from sqlmodel import Session, select
from models.model import Usuario

# Repository serve para acesso ao banco

#TODO: ver onde colocar validações nas camadas 


def buscar_por_email(
        email: str, 
        session: Session
) -> Usuario | None:

    return session.scalar(
        select(Usuario).where(Usuario.email == email)
    )

def criar_user(
        nome: str, 
        email: str, 
        senha_hash: str, 
        session: Session
) -> Usuario:

    usuario = Usuario(
        nome=nome,
        email=email,
        senha_hash=senha_hash
    )

    session.add(usuario)
    session.commit()
    session.refresh(usuario)

    return usuario


def atualizar(
        usuario: Usuario,
        session: Session
) -> Usuario:

    session.add(usuario)
    session.commit()
    session.refresh(usuario)

    return usuario

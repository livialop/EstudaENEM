from fastapi import APIRouter, Depends, HTTPException, status
from app.dto.usuariosDto import AreaInicialResponse
from models.model import Usuario
from app.routers.auth.auth import get_usuario_logado
from app.services.performance_service import obter_desempenho_usuario
from database.database import get_session
from sqlmodel import Session

area_ini_router = APIRouter(prefix="", tags=["Área Inicial"])

@area_ini_router.get("/area_inicial", response_model=AreaInicialResponse)
def area_inicial(
    session: Session = Depends(get_session),
    current_user: Usuario = Depends(get_usuario_logado),
):
    if current_user.id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuário não autenticado.",
        )

    return {
        "message": "Acessou a área inicial",
        "usuario": current_user,
        "desempenho": obter_desempenho_usuario(session, current_user.id),
    }
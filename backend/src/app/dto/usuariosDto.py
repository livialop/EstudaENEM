from pydantic import BaseModel, ConfigDict, EmailStr
from typing import Optional, Literal


class UsuarioResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    nome: str
    papel: Literal["admin", "aluno"]
    ativo: bool


class EvolucaoDesempenho(BaseModel):
    label: str
    percentual: int


class DesempenhoResponse(BaseModel):
    aproveitamento: int
    questoes_respondidas: int
    acertos: int
    erros: int
    tempo_estudo_minutos: int
    evolucao: list[EvolucaoDesempenho]
    por_area: dict[str, int]


class AreaInicialResponse(BaseModel):
    message: str
    usuario: UsuarioResponse
    desempenho: DesempenhoResponse


class UsuarioUpdate(BaseModel):
    nome: Optional[str] = None
    email: Optional[EmailStr] = None
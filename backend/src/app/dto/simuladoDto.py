from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class ProvaDisponivelResponse(BaseModel):
    id: int
    ano: int
    total_questoes: int


class AlternativaResponse(BaseModel):
    letra: str
    texto: str | None = None
    img: str | None = None
    correta: bool


class QuestaoResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    titulo: str
    numero: int
    disciplina: str | None = None
    idioma: str | None = None
    introducao: str | None = None
    enunciado: str | None = None
    alternativas: list[AlternativaResponse]
    alternativa_correta: AlternativaResponse | None = None


class RespostaSimuladoInput(BaseModel):
    questao_id: int
    resposta: str = Field(pattern="^[A-E]$")


class RegistrarSimuladoInput(BaseModel):
    sessao_id: UUID
    ano: int
    disciplina: str
    respostas: list[RespostaSimuladoInput]


class SimuladoResultadoResponse(BaseModel):
    id: int
    ano: int
    disciplina: str
    total_questoes: int
    acertos: int
    percentual: int
    data_conclusao: datetime
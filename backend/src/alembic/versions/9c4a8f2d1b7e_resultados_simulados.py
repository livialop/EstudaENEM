"""Add persistent simulation results.

Revision ID: 9c4a8f2d1b7e
Revises: 458182c5b5c1
Create Date: 2026-12-04
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "9c4a8f2d1b7e"
down_revision: Union[str, Sequence[str], None] = "458182c5b5c1"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "simulado_resultados",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("usuario_id", sa.Integer(), nullable=False),
        sa.Column("prova_id", sa.Integer(), nullable=False),
        sa.Column("sessao_id", sa.String(length=36), nullable=False),
        sa.Column("disciplina", sa.String(length=100), nullable=False),
        sa.Column("total_questoes", sa.Integer(), nullable=False),
        sa.Column("acertos", sa.Integer(), nullable=False),
        sa.Column("percentual", sa.Integer(), nullable=False),
        sa.Column("data_conclusao", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["prova_id"], ["provas.id"]),
        sa.ForeignKeyConstraint(["usuario_id"], ["usuarios.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "usuario_id",
            "sessao_id",
            name="uq_simulado_resultado_usuario_sessao",
        ),
    )


def downgrade() -> None:
    op.drop_table("simulado_resultados")

"""Public profile fields: handle, display name, bio, avatar (US-006, AC-015/AC-017).

Revision ID: 0004
Revises: 0003
"""

import sqlalchemy as sa
from alembic import op

revision: str = "0004"
down_revision: str | None = "0003"
branch_labels: str | None = None
depends_on: str | None = None


def upgrade() -> None:
    op.add_column("users", sa.Column("handle", sa.String(32), nullable=True))
    op.add_column("users", sa.Column("display_name", sa.String(100), nullable=True))
    op.add_column("users", sa.Column("bio", sa.String(500), nullable=True))
    op.add_column("users", sa.Column("avatar_url", sa.String(500), nullable=True))
    op.create_unique_constraint("uq_users_handle", "users", ["handle"])


def downgrade() -> None:
    op.drop_constraint("uq_users_handle", "users", type_="unique")
    op.drop_column("users", "avatar_url")
    op.drop_column("users", "bio")
    op.drop_column("users", "display_name")
    op.drop_column("users", "handle")

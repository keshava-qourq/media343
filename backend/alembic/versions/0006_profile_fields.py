"""US-006: profile fields on users (handle, display name, bio, avatar).

Revision ID: 0006
Revises: 0005
"""

import sqlalchemy as sa
from alembic import op

revision: str = "0006"
down_revision: str | None = "0005"
branch_labels: str | None = None
depends_on: str | None = None


def upgrade() -> None:
    op.add_column("users", sa.Column("handle", sa.String(20), nullable=True))
    op.add_column("users", sa.Column("display_name", sa.String(50), nullable=True))
    op.add_column("users", sa.Column("bio", sa.String(280), nullable=True))
    op.add_column("users", sa.Column("avatar_storage_key", sa.String(512), nullable=True))
    op.add_column("users", sa.Column("avatar_url", sa.String(1024), nullable=True))
    op.create_index("ix_users_handle", "users", ["handle"], unique=True)


def downgrade() -> None:
    op.drop_index("ix_users_handle", table_name="users")
    op.drop_column("users", "avatar_url")
    op.drop_column("users", "avatar_storage_key")
    op.drop_column("users", "bio")
    op.drop_column("users", "display_name")
    op.drop_column("users", "handle")

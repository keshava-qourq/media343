"""US-006: profile fields on users (handle, display name, bio, avatar).

Revision ID: 0006
Revises: 0005
"""

import sqlalchemy as sa
from alembic import op
from sqlalchemy import inspect

revision: str = "0006"
down_revision: str | None = "0005"
branch_labels: str | None = None
depends_on: str | None = None


def _existing_columns(table: str) -> set[str]:
    bind = op.get_bind()
    return {col["name"] for col in inspect(bind).get_columns(table)}


def _existing_indexes(table: str) -> set[str]:
    bind = op.get_bind()
    return {idx["name"] for idx in inspect(bind).get_indexes(table)}


def upgrade() -> None:
    # Guarded against columns/index that already exist: a database that reached this
    # point through a path other than a clean `alembic upgrade head` run (for example a
    # schema brought up once already and re-checked) must not fail re-applying a change
    # that is already there; each add is independent of the others either way.
    columns = _existing_columns("users")
    if "handle" not in columns:
        op.add_column("users", sa.Column("handle", sa.String(20), nullable=True))
    if "display_name" not in columns:
        op.add_column("users", sa.Column("display_name", sa.String(50), nullable=True))
    if "bio" not in columns:
        op.add_column("users", sa.Column("bio", sa.String(280), nullable=True))
    if "avatar_storage_key" not in columns:
        op.add_column("users", sa.Column("avatar_storage_key", sa.String(512), nullable=True))
    if "avatar_url" not in columns:
        op.add_column("users", sa.Column("avatar_url", sa.String(1024), nullable=True))
    if "ix_users_handle" not in _existing_indexes("users"):
        op.create_index("ix_users_handle", "users", ["handle"], unique=True)


def downgrade() -> None:
    columns = _existing_columns("users")
    indexes = _existing_indexes("users")
    if "ix_users_handle" in indexes:
        op.drop_index("ix_users_handle", table_name="users")
    if "avatar_url" in columns:
        op.drop_column("users", "avatar_url")
    if "avatar_storage_key" in columns:
        op.drop_column("users", "avatar_storage_key")
    if "bio" in columns:
        op.drop_column("users", "bio")
    if "display_name" in columns:
        op.drop_column("users", "display_name")
    if "handle" in columns:
        op.drop_column("users", "handle")

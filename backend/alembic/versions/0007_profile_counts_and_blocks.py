"""US-007: follower/following counts on users, and the blocks table.

Revision ID: 0007
Revises: 0006
"""

import sqlalchemy as sa
from alembic import op
from sqlalchemy import inspect

revision: str = "0007"
down_revision: str | None = "0006"
branch_labels: str | None = None
depends_on: str | None = None


def _existing_columns(table: str) -> set[str]:
    bind = op.get_bind()
    return {col["name"] for col in inspect(bind).get_columns(table)}


def _existing_tables() -> set[str]:
    bind = op.get_bind()
    return set(inspect(bind).get_table_names())


def _existing_indexes(table: str) -> set[str]:
    bind = op.get_bind()
    return {idx["name"] for idx in inspect(bind).get_indexes(table)}


def upgrade() -> None:
    # Guarded against columns/table/index that already exist: a database that reached
    # this point through a path other than a clean `alembic upgrade head` run (for
    # example a schema brought up once already and re-checked) must not fail
    # re-applying a change that is already there; each add is independent of the
    # others either way.
    columns = _existing_columns("users")
    if "follower_count" not in columns:
        op.add_column(
            "users",
            sa.Column("follower_count", sa.Integer(), nullable=False, server_default="0"),
        )
    if "following_count" not in columns:
        op.add_column(
            "users",
            sa.Column("following_count", sa.Integer(), nullable=False, server_default="0"),
        )

    if "blocks" not in _existing_tables():
        op.create_table(
            "blocks",
            sa.Column("id", sa.String(36), primary_key=True, nullable=False),
            sa.Column("blocker_id", sa.String(36), sa.ForeignKey("users.id"), nullable=False),
            sa.Column("blocked_id", sa.String(36), sa.ForeignKey("users.id"), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
            sa.UniqueConstraint("blocker_id", "blocked_id", name="uq_blocks_pair"),
        )

    block_indexes = _existing_indexes("blocks") if "blocks" in _existing_tables() else set()
    if "ix_blocks_blocker_id" not in block_indexes:
        op.create_index("ix_blocks_blocker_id", "blocks", ["blocker_id"])
    if "ix_blocks_blocked_id" not in block_indexes:
        op.create_index("ix_blocks_blocked_id", "blocks", ["blocked_id"])


def downgrade() -> None:
    columns = _existing_columns("users")
    tables = _existing_tables()
    block_indexes = _existing_indexes("blocks") if "blocks" in tables else set()
    if "ix_blocks_blocked_id" in block_indexes:
        op.drop_index("ix_blocks_blocked_id", table_name="blocks")
    if "ix_blocks_blocker_id" in block_indexes:
        op.drop_index("ix_blocks_blocker_id", table_name="blocks")
    if "blocks" in tables:
        op.drop_table("blocks")
    if "following_count" in columns:
        op.drop_column("users", "following_count")
    if "follower_count" in columns:
        op.drop_column("users", "follower_count")

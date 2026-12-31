"""Pairing use cases in the service layer (#4232).

``pair_user`` and ``redeem_pairing`` carry what the two pairing endpoints
of ``routers/sync.py`` used to do with the request Session: look the user
up and refuse an unknown one. They read through ``UsersRepository``, so
the router no longer touches the database. The endpoint behaviour stays
pinned by ``test_sync_router.py``; these tests pin the service contract.
"""

from __future__ import annotations

from collections.abc import Iterator

import pytest
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.exceptions import NotFoundError
from app.models import User
from app.repositories.users_repo import SqlAlchemyUsersRepository
from app.services import pairing as pairing_service


@pytest.fixture()
def db() -> Iterator[Session]:
    """A session on the test database, with an empty token store."""
    pairing_service._reset_for_tests()
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()
        pairing_service._reset_for_tests()


def _user(db: Session, name: str = "Aster") -> User:
    return SqlAlchemyUsersRepository(db).create(name=name, email=None, language="de")


def test_pair_user_returns_a_token_for_an_existing_user(db: Session):
    user = _user(db)

    token = pairing_service.pair_user(SqlAlchemyUsersRepository(db), user.id)

    assert (token.user_id, token.user_name) == (user.id, "Aster")
    assert token.token


def test_pair_user_raises_not_found_when_the_user_is_unknown(db: Session):
    with pytest.raises(NotFoundError, match="not found"):
        pairing_service.pair_user(SqlAlchemyUsersRepository(db), "no-such-user")


def test_redeem_pairing_returns_the_user_of_the_token(db: Session):
    user = _user(db)
    users = SqlAlchemyUsersRepository(db)
    token = pairing_service.pair_user(users, user.id)

    redeemed = pairing_service.redeem_pairing(users, token.token)

    assert redeemed.id == user.id


@pytest.mark.parametrize(
    "token_value",
    ["never-issued", ""],
    ids=["unknown token", "empty token"],
)
def test_redeem_pairing_raises_not_found_for_a_token_never_issued(
    db: Session, token_value: str
):
    with pytest.raises(NotFoundError, match="invalid, expired, or already used"):
        pairing_service.redeem_pairing(SqlAlchemyUsersRepository(db), token_value)


def test_redeem_pairing_raises_not_found_when_the_token_was_used(db: Session):
    user = _user(db)
    users = SqlAlchemyUsersRepository(db)
    token = pairing_service.pair_user(users, user.id)
    pairing_service.redeem_pairing(users, token.token)

    with pytest.raises(NotFoundError, match="invalid, expired, or already used"):
        pairing_service.redeem_pairing(users, token.token)


def test_redeem_pairing_raises_not_found_when_the_user_was_deleted_after_mint(db: Session):
    user = _user(db)
    users = SqlAlchemyUsersRepository(db)
    token = pairing_service.pair_user(users, user.id)
    db.delete(user)
    db.commit()

    with pytest.raises(NotFoundError, match=f"User {user.id!r} not found"):
        pairing_service.redeem_pairing(users, token.token)

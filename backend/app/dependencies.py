from datetime import datetime, timezone
from hashlib import sha256
from typing import Annotated

from fastapi import Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from .config import get_settings
from .database import get_db
from .models import User, UserSession


DbSession = Annotated[Session, Depends(get_db)]

DEV_USER_ID = 1
DEV_USER_EMAIL = "local-dev-1@example.invalid"

LOCAL_ORIGINS = {
    "http://127.0.0.1:5173",
    "http://127.0.0.1:8000"
}

SESSION_COOKIE = "husync_session"
SESSION_SECONDS = 60 * 60 * 24


def hash_session_token(token: str) -> str:
    return sha256(token.encode()).hexdigest()


def require_trusted_origin(request: Request):
    settings = get_settings()

    allowed_origins = {
        str(settings.frontend_origin).rstrip("/")
    }

    if settings.env == "local":
        allowed_origins.add("http://127.0.0.1:8000")

    if request.headers.get("origin") not in allowed_origins:
        raise HTTPException(
            status_code=403,
            detail="Invalid request origin"
        )


def get_current_user(request: Request, db: DbSession) -> User:

    # 実際のログイン状態を確認
    token = request.cookies.get(SESSION_COOKIE)

    if token:

        if request.method not in {"GET", "HEAD", "OPTIONS"}:
            require_trusted_origin(request)

        session = db.scalar(
            select(UserSession).where(
                UserSession.token_hash == hash_session_token(token),
                UserSession.expires_at > datetime.now(timezone.utc)
            )
        )

        if session is not None:
            user = db.get(User, session.user_id)

            if user is not None:
                return user

        raise HTTPException(
            status_code=401,
            detail="Login required"
        )

    # 既存の開発用ログイン機能
    if (
        request.app.state.dev_auth
        and request.client
        and request.client.host == "127.0.0.1"
        and request.headers.get("origin") in LOCAL_ORIGINS | {None}
        and request.headers.get("sec-fetch-site") != "cross-site"
    ):
        user = db.get(User, DEV_USER_ID)

        if user is not None and user.email == DEV_USER_EMAIL:
            return user

    raise HTTPException(
        status_code=401,
        detail="Login required"
    )


CurrentUser = Annotated[User, Depends(get_current_user)]
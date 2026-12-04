from typing import Annotated

from fastapi import Depends, HTTPException, Request
from sqlalchemy.orm import Session

from .database import get_db
from .models import User

DbSession = Annotated[Session, Depends(get_db)]
DEV_USER_ID = 1
DEV_USER_EMAIL = "local-dev-1@example.invalid"
LOCAL_ORIGINS = {"http://127.0.0.1:5173", "http://127.0.0.1:8000"}


def get_current_user(request: Request, db: DbSession) -> User:
    # Replace this branch with session verification when real authentication is ready.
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
    raise HTTPException(status_code=401, detail="Login required")


CurrentUser = Annotated[User, Depends(get_current_user)]

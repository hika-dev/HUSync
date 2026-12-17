from datetime import datetime, timedelta, timezone
from secrets import token_urlsafe

from fastapi import APIRouter, HTTPException, Request, Response
from pwdlib import PasswordHash
from pwdlib.exceptions import UnknownHashError
from sqlalchemy import select, delete
from sqlalchemy.dialects.postgresql import insert

from ..config import get_settings
from ..dependencies import (
    DbSession,
    CurrentUser,
    DEV_USER_ID,
    SESSION_COOKIE,
    SESSION_SECONDS,
    hash_session_token,
    require_trusted_origin
)
from ..models import User, Department, UserSession
from ..schemas.users import UserRegister, UserLogin, SessionUser


router = APIRouter(prefix="/auth", tags=["auth"])

password_hasher = PasswordHash.recommended()
dummy_hash = password_hasher.hash(token_urlsafe(32))


# アカウント登録
@router.post("/register", response_model=SessionUser, status_code=201)
def register(data: UserRegister, db: DbSession):

    department = db.get(Department, data.department_id)

    if department is None:
        raise HTTPException(
            status_code=400,
            detail="指定された学科が存在しません"
        )

    hashed_password = password_hasher.hash(
        data.password.get_secret_value()
    )

    user = db.scalar(
        insert(User)
        .values(
            email=str(data.email),
            password_hash=hashed_password,
            department_id=data.department_id,
            grade=data.grade
        )
        .on_conflict_do_nothing(index_elements=[User.email])
        .returning(User)
    )

    if user is None:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="このメールアドレスは既に登録されています"
        )

    result = SessionUser.model_validate(user)

    db.commit()

    return result


# ログイン
@router.post("/login", response_model=SessionUser)
def login(
    data: UserLogin,
    db: DbSession,
    request: Request,
    response: Response
):

    require_trusted_origin(request)

    user = db.scalar(
        select(User).where(User.email == str(data.email))
    )

    password = data.password.get_secret_value()

    if user is None or user.id == DEV_USER_ID:
        password_hasher.verify(password, dummy_hash)
        valid = False
    else:
        try:
            valid = password_hasher.verify(
                password,
                user.password_hash
            )
        except UnknownHashError:
            valid = False

    if not valid:
        raise HTTPException(
            status_code=401,
            detail="メールアドレスまたはパスワードが違います"
        )

    # 古いセッションを無効化
    old_token = request.cookies.get(SESSION_COOKIE)

    if old_token:
        db.execute(
            delete(UserSession).where(
                UserSession.token_hash ==
                hash_session_token(old_token)
            )
        )

    # 新しいセッションを発行
    token = token_urlsafe(32)

    session = UserSession(
        user_id=user.id,
        token_hash=hash_session_token(token),
        expires_at=datetime.now(timezone.utc)
        + timedelta(seconds=SESSION_SECONDS)
    )

    db.add(session)

    result = SessionUser.model_validate(user)

    db.commit()

    # ブラウザにCookieを保存
    response.set_cookie(
        key=SESSION_COOKIE,
        value=token,
        httponly=True,
        secure=get_settings().env == "production",
        samesite="lax",
        max_age=SESSION_SECONDS,
        path="/api"
    )

    response.headers["Cache-Control"] = "no-store"

    return result


# ログアウト
@router.post("/logout", status_code=204, response_class=Response)
def logout(
    request: Request,
    db: DbSession,
    user: CurrentUser
):

    require_trusted_origin(request)

    token = request.cookies.get(SESSION_COOKIE)

    if token:
        db.execute(
            delete(UserSession).where(
                UserSession.token_hash == hash_session_token(token),
                UserSession.user_id == user.id
            )
        )

        db.commit()

    response = Response(status_code=204)

    response.delete_cookie(
        key=SESSION_COOKIE,
        path="/api",
        httponly=True,
        secure=get_settings().env == "production",
        samesite="lax"
    )

    return response
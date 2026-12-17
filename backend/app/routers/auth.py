from fastapi import APIRouter, HTTPException
from pwdlib import PasswordHash
from sqlalchemy.dialects.postgresql import insert

from ..dependencies import DbSession
from ..models import User, Department
from ..schemas.users import UserRegister, SessionUser


router = APIRouter(prefix="/auth", tags=["auth"])

password_hasher = PasswordHash.recommended()


@router.post("/register", response_model=SessionUser, status_code=201)
def register(data: UserRegister, db: DbSession):

    # 学科が存在するか確認
    department = db.get(Department, data.department_id)

    if department is None:
        raise HTTPException(
            status_code=400,
            detail="指定された学科が存在しません"
        )

    # パスワードをハッシュ化
    hashed_password = password_hasher.hash(
        data.password.get_secret_value()
    )

    # ユーザー情報を登録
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

    # メールアドレスの重複確認
    if user is None:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="このメールアドレスは既に登録されています"
        )

    # 登録結果を作成
    result = SessionUser.model_validate(user)

    # データベースに保存
    db.commit()

    return result
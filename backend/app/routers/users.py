from fastapi import APIRouter
from sqlalchemy import select

from ..dependencies import CurrentUser, DbSession
from ..models.users import Department
from ..schemas.users import SessionUser, DepartmentRead

router = APIRouter(tags=["users"])


@router.get("/users/me", response_model=SessionUser)
def read_me(user: CurrentUser):
    return user


# 学科一覧取得API
@router.get("/departments", response_model=list[DepartmentRead])
def list_departments(db: DbSession):
    return db.scalars(
        select(Department).order_by(Department.id)
    ).all()
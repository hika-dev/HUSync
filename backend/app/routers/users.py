from fastapi import APIRouter, HTTPException
from sqlalchemy import select

from ..dependencies import CurrentUser, DbSession, DEV_USER_ID
from ..models import Department
from ..schemas.users import (
    SessionUser,
    DepartmentRead,
    UserProfileUpdate
)


router = APIRouter(tags=["users"])


@router.get("/users/me", response_model=SessionUser)
def read_me(user: CurrentUser):
    return user


@router.get("/departments", response_model=list[DepartmentRead])
def list_departments(db: DbSession):
    return db.scalars(
        select(Department).order_by(Department.id)
    ).all()


@router.patch("/users/me", response_model=SessionUser)
def update_me(
    data: UserProfileUpdate,
    user: CurrentUser,
    db: DbSession
):

    if user.id == DEV_USER_ID:
        raise HTTPException(
            status_code=403,
            detail="開発用アカウントは変更できません"
        )

    changes = data.model_dump(exclude_unset=True)

    if not changes or any(value is None for value in changes.values()):
        raise HTTPException(
            status_code=422,
            detail="変更する項目を正しく指定してください"
        )

    if "department_id" in changes:
        department = db.get(
            Department,
            changes["department_id"]
        )

        if department is None:
            raise HTTPException(
                status_code=400,
                detail="指定された学科が存在しません"
            )

        user.department_id = changes["department_id"]

    if "grade" in changes:
        user.grade = changes["grade"]

    db.commit()
    db.refresh(user)

    return user

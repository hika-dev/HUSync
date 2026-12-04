from fastapi import APIRouter

from ..dependencies import CurrentUser
from ..schemas.users import SessionUser

router = APIRouter(tags=["users"])


@router.get("/users/me", response_model=SessionUser)
def read_me(user: CurrentUser):
    return user

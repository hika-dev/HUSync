from fastapi import APIRouter, Depends
from sqlalchemy import select

from ..dependencies import DbSession, get_current_user
from ..models import Category
from ..schemas.questions import CategoryRead

router = APIRouter(tags=["questions"])


@router.get("/categories", response_model=list[CategoryRead], dependencies=[Depends(get_current_user)])
def list_categories(db: DbSession):
    # The API returns category ids and names in a stable order.
    return db.scalars(select(Category).order_by(Category.id)).all()

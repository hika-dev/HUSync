from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.models import Category

# Draft master values taken from the home wireframe.
CATEGORY_NAMES = ("授業・履修", "大学生活", "就職活動")


def seed_initial(db: Session):
    db.execute(
        insert(Category)
        .values([{"name": name} for name in CATEGORY_NAMES])
        .on_conflict_do_nothing(index_elements=[Category.name])
    )

from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.models import Category, Department

# カテゴリー一覧
CATEGORY_NAMES = ("授業・履修", "大学生活", "就職活動")

# 学科一覧
DEPARTMENT_NAMES = (
    "機械工学科",
    "情報工学科",
    "電気電子工学科",
    "建築学科",
    "都市環境学科",
    "情報科学科",
    "薬学科",
    "看護学科",
    "理学療法学科",
    "義肢装具学科",
    "臨床工学科",
    "診療放射線学科",
    "メディアデザイン学科",
    "人間社会学科",
)


def seed_initial(db: Session):
    # カテゴリーを登録
    db.execute(
        insert(Category)
        .values([{"name": name} for name in CATEGORY_NAMES])
        .on_conflict_do_nothing(index_elements=[Category.name])
    )

    # 学科を登録
    db.execute(
        insert(Department)
        .values([{"name": name} for name in DEPARTMENT_NAMES])
        .on_conflict_do_nothing(index_elements=[Department.name])
    )
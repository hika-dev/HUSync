from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.config import get_settings
from app.dependencies import DEV_USER_EMAIL, DEV_USER_ID
from app.models import Answer, Category, Department, Notification, Question, User
from .seed_initial import CATEGORY_NAMES

# These fixtures cannot be authenticated by password. Real registration stores a hash.
DISABLED_PASSWORD = "!"
DEVELOPMENT_DEPARTMENTS = ("開発用・情報系", "開発用・工学系", "開発用・医療系")


def add_if_missing(db: Session, model, **values):
    # Explicit fixture keys remain stable even when the script is run again.
    db.execute(insert(model).values(**values).on_conflict_do_nothing())


def seed_test(db: Session):
    settings = get_settings()
    if settings.env != "local" or not settings.seed_test:
        raise RuntimeError("Set HUSYNC_SEED_TEST=true in local mode to load fixtures.")

    for name in DEVELOPMENT_DEPARTMENTS:
        add_if_missing(db, Department, name=name)
    departments = {
        item.name: item.id
        for item in db.scalars(select(Department).where(Department.name.in_(DEVELOPMENT_DEPARTMENTS)))
    }
    categories = {
        item.name: item.id
        for item in db.scalars(select(Category).where(Category.name.in_(CATEGORY_NAMES)))
    }

    users = (
        (DEV_USER_ID, DEV_USER_EMAIL, DEVELOPMENT_DEPARTMENTS[0], 3),
        (-2, "local-dev-2@example.invalid", DEVELOPMENT_DEPARTMENTS[1], 2),
        (-3, "local-dev-3@example.invalid", DEVELOPMENT_DEPARTMENTS[2], 4),
    )
    for user_id, email, department, grade in users:
        add_if_missing(db, User, id=user_id, email=email, password_hash=DISABLED_PASSWORD,
                       department_id=departments[department], grade=grade)
        stored = db.get(User, user_id)
        if stored is None or stored.email != email:
            raise RuntimeError(f"Fixture user ID {user_id} conflicts with existing data.")

    # Negative post IDs and the matching notification IDs are reserved for fixtures.
    now = datetime.now(timezone.utc)
    questions = (
        (-1, DEV_USER_ID, 0, "おすすめの選択科目は？", "履修登録の参考にしたいです。", 1),
        (-2, -2, 1, "空きコマの過ごし方は？", "学内で静かに過ごせる場所を探しています。", 5),
        (-3, DEV_USER_ID, 2, "インターンはいつから？", "就職活動の準備を始めたいです。", 40),
    )
    for question_id, user_id, category, title, body, age_days in questions:
        target_department_id = departments[DEVELOPMENT_DEPARTMENTS[0]] if question_id == -1 else None
        includes_lower_grades = question_id == -2
        add_if_missing(db, Question, id=question_id, user_id=user_id,
                       category_id=categories[CATEGORY_NAMES[category]], title=title,
                       body=body, target_department_id=target_department_id,
                       target_grade_1=includes_lower_grades, target_grade_2=includes_lower_grades,
                       target_grade_3=True, target_grade_4=True,
                       created_at=now - timedelta(days=age_days))
        if db.get(Question, question_id).user_id != user_id:
            raise RuntimeError(f"Fixture question ID {question_id} conflicts with existing data.")

    for answer_id, question_id, author, body in (
        (-1, -1, -2, "シラバスの課題量も確認するとよいです。"),
        (-2, -3, -3, "夏休み前に説明会を調べました。"),
        (-3, -2, DEV_USER_ID, "図書館の自習席を使っています。"),
    ):
        add_if_missing(db, Answer, id=answer_id, question_id=question_id, user_id=author,
                       body=body, created_at=db.get(Question, question_id).created_at + timedelta(hours=2))
        stored = db.get(Answer, answer_id)
        if (stored.question_id, stored.user_id) != (question_id, author):
            raise RuntimeError(f"Fixture answer ID {answer_id} conflicts with existing data.")

    for answer_id, recipient, read in ((-1, DEV_USER_ID, False), (-2, DEV_USER_ID, True), (-3, -2, False)):
        created_at = db.get(Answer, answer_id).created_at
        add_if_missing(db, Notification, id=answer_id, user_id=recipient, answer_id=answer_id,
                       created_at=created_at, read_at=created_at + timedelta(minutes=5) if read else None)
        stored = db.get(Notification, answer_id)
        if stored is None or (stored.user_id, stored.answer_id) != (recipient, answer_id):
            raise RuntimeError(f"Fixture notification ID {answer_id} conflicts with existing data.")

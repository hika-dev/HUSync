from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import func, select

from ..dependencies import CurrentUser, DbSession, get_current_user
from ..models import Answer, Category, Department, Question, User
from ..schemas.questions import (
    ALL_GRADES, CategoryRead, MasterRead, QuestionCreate, QuestionDetail, QuestionUpdate,
)

router = APIRouter(tags=["questions"])


@router.get("/categories", response_model=list[CategoryRead], dependencies=[Depends(get_current_user)])
def list_categories(db: DbSession):
    # The API returns category ids and names in a stable order.
    return db.scalars(select(Category).order_by(Category.id)).all()


def target_grades_of(question: Question) -> list[int]:
    # DB の target_grade_1〜4 を、APIの学年配列（昇順）に変換する。
    return [grade for grade in ALL_GRADES if getattr(question, f"target_grade_{grade}")]


def set_target_grades(question: Question, grades: list[int]):
    for grade in ALL_GRADES:
        setattr(question, f"target_grade_{grade}", grade in grades)


def to_question_detail(db: DbSession, question: Question, user: User) -> QuestionDetail:
    # 投稿者のIDやメールは返さず、本人かどうかだけを is_mine で伝える。
    category = db.get(Category, question.category_id)
    department = db.get(Department, question.target_department_id) if question.target_department_id else None
    answer_count = db.scalar(select(func.count()).select_from(Answer).where(Answer.question_id == question.id))
    return QuestionDetail(
        id=question.id,
        title=question.title,
        body=question.body,
        category=MasterRead.model_validate(category),
        target_department=MasterRead.model_validate(department) if department else None,
        target_grades=target_grades_of(question),
        created_at=question.created_at,
        updated_at=question.updated_at,
        answer_count=answer_count,
        is_mine=question.user_id == user.id,
    )


def check_references(db: DbSession, category_id: int | None, department_id: int | None):
    if category_id is not None and db.get(Category, category_id) is None:
        raise HTTPException(status_code=422, detail="指定されたカテゴリが存在しません。")
    if department_id is not None and db.get(Department, department_id) is None:
        raise HTTPException(status_code=422, detail="指定された学科が存在しません。")


def get_question_or_404(db: DbSession, question_id: int) -> Question:
    question = db.get(Question, question_id)
    if question is None:
        raise HTTPException(status_code=404, detail="質問が見つかりません。")
    return question


def get_own_question(db: DbSession, question_id: int, user: User) -> Question:
    question = get_question_or_404(db, question_id)
    if question.user_id != user.id:
        raise HTTPException(status_code=403, detail="自分の質問だけを変更できます。")
    return question


@router.post("/questions", response_model=QuestionDetail, status_code=201)
def create_question(data: QuestionCreate, db: DbSession, user: CurrentUser):
    check_references(db, data.category_id, data.target_department_id)

    question = Question(
        user_id=user.id,
        category_id=data.category_id,
        title=data.title,
        body=data.body,
        target_department_id=data.target_department_id,
    )
    set_target_grades(question, data.target_grades)
    db.add(question)
    db.commit()
    db.refresh(question)  # 投稿日時はDBで記録されるため読み直す。
    return to_question_detail(db, question, user)


@router.get("/questions/{question_id}", response_model=QuestionDetail)
def read_question(question_id: int, db: DbSession, user: CurrentUser):
    return to_question_detail(db, get_question_or_404(db, question_id), user)


@router.patch("/questions/{question_id}", response_model=QuestionDetail)
def update_question(question_id: int, data: QuestionUpdate, db: DbSession, user: CurrentUser):
    question = get_own_question(db, question_id, user)
    changes = data.model_dump(exclude_unset=True)
    if not changes:
        raise HTTPException(status_code=422, detail="変更する項目を指定してください。")
    check_references(db, changes.get("category_id"), changes.get("target_department_id"))

    grades = changes.pop("target_grades", None)
    for name, value in changes.items():
        setattr(question, name, value)
    if grades is not None:
        set_target_grades(question, grades)
    question.updated_at = func.now()  # 編集日時はDBの時刻で記録する。
    db.commit()
    db.refresh(question)
    return to_question_detail(db, question, user)


@router.delete("/questions/{question_id}", status_code=204)
def delete_question(question_id: int, db: DbSession, user: CurrentUser):
    # 回答と通知は外部キーの CASCADE でDBが一緒に削除する（docs/database.md 5章）。
    db.delete(get_own_question(db, question_id, user))
    db.commit()
    return Response(status_code=204)

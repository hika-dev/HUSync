from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select

from ..dependencies import CurrentUser, DbSession, get_current_user
from ..models import Answer, Category, Department, Question, User
from ..schemas.questions import ALL_GRADES, CategoryRead, MasterRead, QuestionCreate, QuestionDetail

router = APIRouter(tags=["questions"])


@router.get("/categories", response_model=list[CategoryRead], dependencies=[Depends(get_current_user)])
def list_categories(db: DbSession):
    # The API returns category ids and names in a stable order.
    return db.scalars(select(Category).order_by(Category.id)).all()


def target_grades_of(question: Question) -> list[int]:
    # DB の target_grade_1〜4 を、APIの学年配列（昇順）に変換する。
    return [grade for grade in ALL_GRADES if getattr(question, f"target_grade_{grade}")]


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


@router.post("/questions", response_model=QuestionDetail, status_code=201)
def create_question(data: QuestionCreate, db: DbSession, user: CurrentUser):
    if db.get(Category, data.category_id) is None:
        raise HTTPException(status_code=422, detail="指定されたカテゴリが存在しません。")
    if data.target_department_id is not None and db.get(Department, data.target_department_id) is None:
        raise HTTPException(status_code=422, detail="指定された学科が存在しません。")

    question = Question(
        user_id=user.id,
        category_id=data.category_id,
        title=data.title,
        body=data.body,
        target_department_id=data.target_department_id,
        **{f"target_grade_{grade}": grade in data.target_grades for grade in ALL_GRADES},
    )
    db.add(question)
    db.commit()
    db.refresh(question)  # 投稿日時はDBで記録されるため読み直す。
    return to_question_detail(db, question, user)

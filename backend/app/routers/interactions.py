from typing import Annotated

from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import func, select, update

from ..dependencies import CurrentUser, DbSession
from ..models import Answer, Notification, Question
from ..schemas.interactions import (
    AnswerRead, AnswerWrite, NotificationPage, NotificationRead, NotificationUpdate, UnreadCount,
)

router = APIRouter(tags=["interactions"])


@router.post("/questions/{question_id}/answers", response_model=AnswerRead, status_code=201)
def create_answer(question_id: int, data: AnswerWrite, db: DbSession, user: CurrentUser):
    question = db.get(Question, question_id)
    if question is None:
        raise HTTPException(status_code=404, detail="質問が見つかりません。")

    answer = Answer(question_id=question.id, user_id=user.id, body=data.body)
    db.add(answer)
    db.flush()  # 通知に使う回答IDを取得する。同じトランザクションで保存する。
    if question.user_id != user.id:
        db.add(Notification(user_id=question.user_id, answer_id=answer.id))

    result = AnswerRead(
        id=answer.id, question_id=answer.question_id, body=answer.body,
        created_at=answer.created_at, updated_at=answer.updated_at, is_mine=True,
    )
    db.commit()
    return result


def count_unread(db: DbSession, user_id: int) -> int:
    return db.scalar(
        select(func.count()).select_from(Notification)
        .where(Notification.user_id == user_id, Notification.read_at.is_(None))
    )


def select_notifications(user_id: int):
    # 通知は回答を経由して質問へつながる。受信者IDはレスポンスに含めない。
    return (
        select(Notification.id, Question.id.label("question_id"),
               Question.title.label("question_title"), Notification.created_at, Notification.read_at)
        .join(Answer, Answer.id == Notification.answer_id)
        .join(Question, Question.id == Answer.question_id)
        .where(Notification.user_id == user_id)
    )


@router.get("/notifications", response_model=NotificationPage)
def list_notifications(
    db: DbSession,
    user: CurrentUser,
    unread_only: bool = False,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 20,
):
    query = select_notifications(user.id)
    if unread_only:
        query = query.where(Notification.read_at.is_(None))
    total = db.scalar(select(func.count()).select_from(query.subquery()))
    rows = db.execute(
        query.order_by(Notification.created_at.desc(), Notification.id.desc())
        .offset((page - 1) * page_size).limit(page_size)
    ).mappings()
    return NotificationPage(
        items=[NotificationRead(**row) for row in rows],
        page=page,
        page_size=page_size,
        total=total,
        unread_count=count_unread(db, user.id),
    )


@router.get("/notifications/unread-count", response_model=UnreadCount)
def get_unread_count(db: DbSession, user: CurrentUser):
    return UnreadCount(unread_count=count_unread(db, user.id))


@router.patch("/notifications/read-all", response_model=UnreadCount)
def read_all_notifications(db: DbSession, user: CurrentUser):
    db.execute(
        update(Notification).where(Notification.user_id == user.id, Notification.read_at.is_(None))
        .values(read_at=func.now())
    )
    db.commit()
    return UnreadCount(unread_count=count_unread(db, user.id))


@router.patch("/notifications/{notification_id}", response_model=NotificationRead)
def update_notification(notification_id: int, data: NotificationUpdate, db: DbSession, user: CurrentUser):
    # 既読を再送しても、最初に既読にした日時を維持する。
    read_at = func.coalesce(Notification.read_at, func.now()) if data.is_read else None
    updated_id = db.scalar(
        update(Notification).where(Notification.id == notification_id, Notification.user_id == user.id)
        .values(read_at=read_at).returning(Notification.id)
    )
    if updated_id is None:
        raise HTTPException(status_code=404, detail="通知が見つかりません。")
    row = db.execute(select_notifications(user.id).where(Notification.id == updated_id)).mappings().one()
    result = NotificationRead(**row)
    db.commit()
    return result

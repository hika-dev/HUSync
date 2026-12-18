from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, StrictBool, StringConstraints


class AnswerWrite(BaseModel):
    body: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


class AnswerRead(BaseModel):
    id: int
    question_id: int
    body: str
    created_at: datetime
    updated_at: datetime | None
    is_mine: bool


class NotificationRead(BaseModel):
    id: int
    question_id: int
    question_title: str
    created_at: datetime
    read_at: datetime | None


class UnreadCount(BaseModel):
    unread_count: int


class NotificationPage(UnreadCount):
    items: list[NotificationRead]
    page: int
    page_size: int
    total: int


class NotificationUpdate(BaseModel):
    is_read: StrictBool

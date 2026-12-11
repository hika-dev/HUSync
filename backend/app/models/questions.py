from datetime import datetime

from sqlalchemy import Boolean, CheckConstraint, DateTime, ForeignKey, String, Text, func, true
from sqlalchemy.orm import Mapped, mapped_column

from ..database import Base


class Category(Base):
    __tablename__ = "categories"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100), unique=True)


class Question(Base):
    __tablename__ = "questions"
    __table_args__ = (
        CheckConstraint(
            "target_grade_1 OR target_grade_2 OR target_grade_3 OR target_grade_4",
            name="ck_questions_at_least_one_target_grade",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    category_id: Mapped[int] = mapped_column(ForeignKey("categories.id"), index=True)
    title: Mapped[str] = mapped_column(Text)
    body: Mapped[str] = mapped_column(Text)
    target_department_id: Mapped[int | None] = mapped_column(ForeignKey("departments.id"))
    target_grade_1: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default=true())
    target_grade_2: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default=true())
    target_grade_3: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default=true())
    target_grade_4: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default=true())
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

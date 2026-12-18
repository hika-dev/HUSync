from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StrictInt, StringConstraints, field_validator

ALL_GRADES = [1, 2, 3, 4]

NonEmptyText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


class CategoryRead(BaseModel):
    # Read id and name from the SQLAlchemy object and expose only these fields.
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str


class MasterRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str


class QuestionCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: NonEmptyText
    body: NonEmptyText
    category_id: StrictInt = Field(gt=0)
    # 省略または null は全学科。
    target_department_id: StrictInt | None = Field(default=None, gt=0)
    # 省略は全学年。null・空配列・範囲外・重複は 422。
    target_grades: list[Annotated[StrictInt, Field(ge=1, le=4)]] = Field(
        default_factory=lambda: list(ALL_GRADES), min_length=1
    )

    @field_validator("target_grades")
    @classmethod
    def grades_must_be_unique(cls, grades: list[int]) -> list[int]:
        if len(set(grades)) != len(grades):
            raise ValueError("対象学年が重複しています。")
        return sorted(grades)


class QuestionDetail(BaseModel):
    id: int
    title: str
    body: str
    category: MasterRead
    target_department: MasterRead | None
    target_grades: list[int]
    created_at: datetime
    updated_at: datetime | None
    answer_count: int
    is_mine: bool

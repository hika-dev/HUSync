from pydantic import BaseModel


class AnswerWrite(BaseModel):
    body: str

from pydantic import BaseModel, ConfigDict, Field, EmailStr, SecretStr


class SessionUser(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    email: str
    department_id: int
    grade: int


class UserRegister(BaseModel):
    email: EmailStr
    password: SecretStr = Field(min_length=8, max_length=128)
    department_id: int = Field(gt=0)
    grade: int = Field(ge=1, le=4)
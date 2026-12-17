from pydantic import BaseModel, ConfigDict, Field, EmailStr, SecretStr


class SessionUser(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    email: str
    department_id: int
    grade: int


class DepartmentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str


class UserRegister(BaseModel):
    email: EmailStr
    password: SecretStr = Field(min_length=8, max_length=128)
    department_id: int = Field(gt=0)
    grade: int = Field(ge=1, le=4)


class UserLogin(BaseModel):
    email: EmailStr
    password: SecretStr = Field(min_length=1, max_length=128)


class UserProfileUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    department_id: int | None = Field(default=None, gt=0)
    grade: int | None = Field(default=None, ge=1, le=4)

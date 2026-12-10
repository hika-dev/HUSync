from pydantic import BaseModel, ConfigDict


class SessionUser(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    # Only returned by the endpoint for the current user.
    email: str
    department_id: int
    grade: int

class DepartmentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
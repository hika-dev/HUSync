from pydantic import BaseModel, ConfigDict


class CategoryRead(BaseModel):
    # Read id and name from the SQLAlchemy object and expose only these fields.
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str

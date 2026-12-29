from pydantic import BaseModel, Field


class TransactionItemCreate(BaseModel):
    waste_type_id: int = Field(gt=0)
    weight: float = Field(ge=0, le=1_000_000, allow_inf_nan=False)


class TransactionCreate(BaseModel):
    user_id: int = Field(gt=0)
    notes: str | None = Field(default=None, max_length=1000)
    items: list[TransactionItemCreate] = Field(max_length=100)

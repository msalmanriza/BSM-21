from pydantic import BaseModel, Field, field_validator


MAX_PRICE = 1_000_000_000


class WasteCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    category: str | None = Field(default=None, max_length=100)
    price_per_kg: int = Field(ge=0, le=MAX_PRICE)
    purchase_price: int = Field(default=0, ge=0, le=MAX_PRICE)
    selling_price: int = Field(default=0, ge=0, le=MAX_PRICE)
    status: str = Field(default="aktif", max_length=20)

    @field_validator("name", "status")
    @classmethod
    def validate_required_text(cls, value: str) -> str:
        text = value.strip()
        if not text:
            raise ValueError("Nilai tidak boleh kosong")
        return text


class WasteUpdate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    category: str | None = Field(default=None, max_length=100)
    price_per_kg: int = Field(ge=0, le=MAX_PRICE)
    purchase_price: int = Field(default=0, ge=0, le=MAX_PRICE)
    selling_price: int = Field(default=0, ge=0, le=MAX_PRICE)
    status: str = Field(default="aktif", max_length=20)

    @field_validator("name", "status")
    @classmethod
    def validate_required_text(cls, value: str) -> str:
        text = value.strip()
        if not text:
            raise ValueError("Nilai tidak boleh kosong")
        return text

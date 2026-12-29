import re

from pydantic import BaseModel, Field, field_validator


EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
PHONE_PATTERN = re.compile(r"^[0-9+\-\s().]*$")


def _validate_email(value: str) -> str:
    email = value.strip().lower()
    if not EMAIL_PATTERN.match(email):
        raise ValueError("Format email tidak valid")
    return email


def _validate_optional_phone(value: str | None) -> str | None:
    if value is None:
        return None
    phone = value.strip()
    if len(phone) > 20 or not PHONE_PATTERN.match(phone):
        raise ValueError("Format nomor WhatsApp tidak valid")
    return phone


class UserCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: str = Field(min_length=3, max_length=100)
    password_hash: str = Field(min_length=1, max_length=128)
    phone: str | None = Field(default=None, max_length=20)
    address: str | None = Field(default=None, max_length=1000)
    role: str = Field(default="nasabah", max_length=20)
    status: str = Field(default="aktif", max_length=20)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        name = value.strip()
        if not name:
            raise ValueError("Nama tidak boleh kosong")
        return name

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        return _validate_email(value)

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: str | None) -> str | None:
        return _validate_optional_phone(value)

    @field_validator("role", "status")
    @classmethod
    def validate_label(cls, value: str) -> str:
        label = value.strip().lower()
        if not label:
            raise ValueError("Nilai tidak boleh kosong")
        return label


class UserUpdate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: str = Field(min_length=3, max_length=100)
    phone: str | None = Field(default=None, max_length=20)
    address: str | None = Field(default=None, max_length=1000)
    role: str = Field(default="nasabah", max_length=20)
    status: str = Field(default="aktif", max_length=20)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        name = value.strip()
        if not name:
            raise ValueError("Nama tidak boleh kosong")
        return name

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        return _validate_email(value)

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: str | None) -> str | None:
        return _validate_optional_phone(value)

    @field_validator("role", "status")
    @classmethod
    def validate_label(cls, value: str) -> str:
        label = value.strip().lower()
        if not label:
            raise ValueError("Nilai tidak boleh kosong")
        return label


class LoginRequest(BaseModel):
    email: str = Field(
        ...,
        max_length=100,
        description="Email terdaftar (tidak peka huruf besar/kecil dan otomatis di-strip)",
    )
    password: str = Field(..., min_length=1, max_length=128, description="Password akun")

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        email = value.strip().lower()
        if not email or len(email) > 100:
            raise ValueError("Format email tidak valid")
        return email

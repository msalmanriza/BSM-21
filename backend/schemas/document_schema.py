import re
from datetime import date

from pydantic import BaseModel, Field, field_validator


HTTP_URL_PATTERN = re.compile(r"^https?://[^\s]+$", re.IGNORECASE)


def _validate_image_url(value: str | None) -> str | None:
    if value is None:
        return None
    url = value.strip()
    if not url:
        return ""
    if url.startswith("/"):
        if ".." in url or "\\" in url:
            raise ValueError("Path gambar tidak valid")
        return url
    if HTTP_URL_PATTERN.match(url):
        return url
    raise ValueError("URL gambar harus berupa path relatif atau http(s) yang valid")


def _empty_date_to_none(value):
    if isinstance(value, str) and not value.strip():
        return None
    return value


class DocumentCreate(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    description: str | None = Field(default=None, max_length=5000)
    event_date: date | None = None
    thumbnail: str | None = Field(default=None, max_length=500)
    images: list[str] = Field(default_factory=list, max_length=20)

    @field_validator("event_date", mode="before")
    @classmethod
    def validate_event_date(cls, value):
        return _empty_date_to_none(value)

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str) -> str:
        title = value.strip()
        if not title:
            raise ValueError("Judul tidak boleh kosong")
        return title

    @field_validator("thumbnail")
    @classmethod
    def validate_thumbnail(cls, value: str | None) -> str | None:
        return _validate_image_url(value)

    @field_validator("images")
    @classmethod
    def validate_images(cls, values: list[str]) -> list[str]:
        validated = []
        for value in values:
            if len(value) > 500:
                raise ValueError("URL gambar terlalu panjang")
            validated.append(_validate_image_url(value) or "")
        return validated


class DocumentUpdate(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    description: str | None = Field(default=None, max_length=5000)
    event_date: date | None = None
    thumbnail: str | None = Field(default=None, max_length=500)
    images: list[str] = Field(default_factory=list, max_length=20)

    @field_validator("event_date", mode="before")
    @classmethod
    def validate_event_date(cls, value):
        return _empty_date_to_none(value)

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str) -> str:
        title = value.strip()
        if not title:
            raise ValueError("Judul tidak boleh kosong")
        return title

    @field_validator("thumbnail")
    @classmethod
    def validate_thumbnail(cls, value: str | None) -> str | None:
        return _validate_image_url(value)

    @field_validator("images")
    @classmethod
    def validate_images(cls, values: list[str]) -> list[str]:
        validated = []
        for value in values:
            if len(value) > 500:
                raise ValueError("URL gambar terlalu panjang")
            validated.append(_validate_image_url(value) or "")
        return validated

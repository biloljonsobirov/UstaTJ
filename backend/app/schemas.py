from datetime import datetime

from pydantic import BaseModel, EmailStr, Field


class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)
    full_name: str = Field(min_length=2, max_length=120)
    phone: str = Field(default="", max_length=32)
    city: str = Field(default="Душанбе", max_length=80)
    role: str = Field(default="client")
    category: str | None = None
    title: str | None = None


class LoginIn(BaseModel):
    email: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=1, max_length=72)


class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    phone: str
    city: str
    role: str

    model_config = {"from_attributes": True}


class ReviewOut(BaseModel):
    id: int
    author_name: str
    rating: int
    text: str
    created_at: datetime

    model_config = {"from_attributes": True}


class SpecialistOut(BaseModel):
    id: int
    full_name: str
    title: str
    category: str
    city: str
    bio: str
    price_from: int
    rating: float
    reviews_count: int
    experience_years: int
    photo_url: str
    verified: bool

    model_config = {"from_attributes": True}


class SpecialistDetail(SpecialistOut):
    reviews: list[ReviewOut] = []


class OrderIn(BaseModel):
    specialist_id: int
    service: str = Field(min_length=2, max_length=160)
    city: str = Field(min_length=2, max_length=80)
    message: str = Field(default="", max_length=1000)


class OrderOut(BaseModel):
    id: int
    specialist_id: int
    service: str
    city: str
    message: str
    status: str
    created_at: datetime
    specialist_name: str | None = None
    client_name: str | None = None

    model_config = {"from_attributes": True}


class OrderStatusIn(BaseModel):
    status: str = Field(min_length=2, max_length=32)


class ProfileIn(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    phone: str = Field(default="", max_length=32)
    city: str = Field(min_length=2, max_length=80)

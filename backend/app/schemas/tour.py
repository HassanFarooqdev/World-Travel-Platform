from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from decimal import Decimal


class CategoryResponse(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str]
    icon: Optional[str]
    image_url: Optional[str]

    class Config:
        from_attributes = True


class TourImageResponse(BaseModel):
    id: int
    image_url: str
    caption: Optional[str]
    is_primary: bool
    sort_order: int

    class Config:
        from_attributes = True


class TourCreate(BaseModel):
    title: str
    description: str
    short_description: Optional[str] = None
    category_id: Optional[int] = None
    destination: str
    country: str
    duration_days: int
    duration_nights: int
    price: Decimal
    discounted_price: Optional[Decimal] = None
    discount_percentage: int = 0
    max_participants: int = 20
    available_seats: int = 20
    difficulty_level: str = "moderate"
    tour_type: str = "group"
    featured: bool = False
    cover_image_url: Optional[str] = None
    departure_city: Optional[str] = None
    includes: Optional[str] = None
    excludes: Optional[str] = None
    itinerary: Optional[str] = None
    highlights: Optional[str] = None


class TourUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    short_description: Optional[str] = None
    category_id: Optional[int] = None
    destination: Optional[str] = None
    country: Optional[str] = None
    duration_days: Optional[int] = None
    duration_nights: Optional[int] = None
    price: Optional[Decimal] = None
    discounted_price: Optional[Decimal] = None
    discount_percentage: Optional[int] = None
    max_participants: Optional[int] = None
    available_seats: Optional[int] = None
    difficulty_level: Optional[str] = None
    tour_type: Optional[str] = None
    status: Optional[str] = None
    featured: Optional[bool] = None
    cover_image_url: Optional[str] = None


class TourResponse(BaseModel):
    id: int
    title: str
    slug: str
    description: str
    short_description: Optional[str]
    destination: str
    country: str
    duration_days: int
    duration_nights: int
    price: Decimal
    discounted_price: Optional[Decimal]
    discount_percentage: int
    max_participants: int
    available_seats: int
    difficulty_level: str
    tour_type: str
    status: str
    featured: bool
    cover_image_url: Optional[str]
    rating_avg: Optional[Decimal]
    rating_count: int
    includes: Optional[str]
    excludes: Optional[str]
    highlights: Optional[str]
    itinerary: Optional[str]
    category: Optional[CategoryResponse]
    images: List[TourImageResponse] = []
    created_at: Optional[datetime]

    class Config:
        from_attributes = True


class TourListResponse(BaseModel):
    id: int
    title: str
    slug: str
    short_description: Optional[str]
    destination: str
    country: str
    duration_days: int
    price: Decimal
    discounted_price: Optional[Decimal]
    discount_percentage: int
    available_seats: int
    featured: bool
    cover_image_url: Optional[str]
    rating_avg: Optional[Decimal]
    rating_count: int
    category: Optional[CategoryResponse]

    class Config:
        from_attributes = True

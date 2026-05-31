from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, ForeignKey
from sqlalchemy.types import DECIMAL
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class TourCategory(Base):
    __tablename__ = "tour_categories"

    id = Column(Integer, primary_key=True)
    name = Column(String(100), nullable=False)
    slug = Column(String(100), unique=True, nullable=False)
    description = Column(Text)
    icon = Column(String(100))
    image_url = Column(String(500))
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    tours = relationship("Tour", back_populates="category")


class Tour(Base):
    __tablename__ = "tours"

    id = Column(Integer, primary_key=True)
    title = Column(String(255), nullable=False)
    slug = Column(String(255), unique=True, nullable=False)
    description = Column(Text, nullable=False)
    short_description = Column(String(500))
    category_id = Column(Integer, ForeignKey("tour_categories.id"))
    destination = Column(String(255), nullable=False)
    country = Column(String(100), nullable=False)
    duration_days = Column(Integer, nullable=False)
    duration_nights = Column(Integer, nullable=False)
    price = Column(DECIMAL(10, 2), nullable=False)
    discounted_price = Column(DECIMAL(10, 2))
    discount_percentage = Column(Integer, default=0)
    max_participants = Column(Integer, default=20)
    available_seats = Column(Integer, default=20)
    difficulty_level = Column(String(20), default="moderate")
    tour_type = Column(String(20), default="group")
    status = Column(String(20), default="active")
    featured = Column(Boolean, default=False)
    cover_image_url = Column(String(500))
    departure_city = Column(String(100))
    includes = Column(Text)
    excludes = Column(Text)
    itinerary = Column(Text)
    highlights = Column(Text)
    requirements = Column(Text)
    languages = Column(String(255))
    rating_avg = Column(DECIMAL(3, 2), default=0.00)
    rating_count = Column(Integer, default=0)
    views_count = Column(Integer, default=0)
    bookings_count = Column(Integer, default=0)
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    category = relationship("TourCategory", back_populates="tours")
    images = relationship("TourImage", back_populates="tour", cascade="all, delete-orphan")
    schedules = relationship("TourSchedule", back_populates="tour", cascade="all, delete-orphan")
    bookings = relationship("Booking", back_populates="tour")
    reviews = relationship("Review", back_populates="tour")


class TourImage(Base):
    __tablename__ = "tour_images"

    id = Column(Integer, primary_key=True)
    tour_id = Column(Integer, ForeignKey("tours.id"), nullable=False)
    image_url = Column(String(500), nullable=False)
    caption = Column(String(255))
    is_primary = Column(Boolean, default=False)
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    tour = relationship("Tour", back_populates="images")


class TourSchedule(Base):
    __tablename__ = "tour_schedules"

    id = Column(Integer, primary_key=True)
    tour_id = Column(Integer, ForeignKey("tours.id"), nullable=False)
    start_date = Column(DateTime, nullable=False)
    end_date = Column(DateTime, nullable=False)
    available_seats = Column(Integer, nullable=False)
    booked_seats = Column(Integer, default=0)
    price_override = Column(DECIMAL(10, 2))
    status = Column(String(20), default="available")
    notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    tour = relationship("Tour", back_populates="schedules")

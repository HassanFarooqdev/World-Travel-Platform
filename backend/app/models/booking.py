from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, ForeignKey, Date
from sqlalchemy.types import DECIMAL
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import random, string
from app.database import Base


def generate_booking_ref():
    return 'TW' + ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))


class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True)
    booking_reference = Column(String(20), unique=True, nullable=False, default=generate_booking_ref)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    tour_id = Column(Integer, ForeignKey("tours.id"), nullable=False)
    schedule_id = Column(Integer, ForeignKey("tour_schedules.id"))
    num_adults = Column(Integer, default=1)
    num_children = Column(Integer, default=0)
    total_amount = Column(DECIMAL(10, 2), nullable=False)
    discount_amount = Column(DECIMAL(10, 2), default=0)
    final_amount = Column(DECIMAL(10, 2), nullable=False)
    currency = Column(String(3), default="USD")
    status = Column(String(20), default="pending")         # pending|confirmed|cancelled|completed|refunded
    payment_status = Column(String(20), default="unpaid")  # unpaid|partial|paid|refunded
    special_requests = Column(Text)
    admin_notes = Column(Text)
    booking_date = Column(DateTime(timezone=True), server_default=func.now())
    travel_date = Column(Date)
    cancelled_at = Column(DateTime)
    cancellation_reason = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    user = relationship("User", back_populates="bookings")
    tour = relationship("Tour", back_populates="bookings")
    passengers = relationship("BookingPassenger", back_populates="booking", cascade="all, delete-orphan")
    payments = relationship("Payment", back_populates="booking")


class BookingPassenger(Base):
    __tablename__ = "booking_passengers"

    id = Column(Integer, primary_key=True)
    booking_id = Column(Integer, ForeignKey("bookings.id"), nullable=False)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    date_of_birth = Column(Date)
    gender = Column(String(10))
    passport_number = Column(String(50))
    nationality = Column(String(100))
    type = Column(String(10), default="adult")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    booking = relationship("Booking", back_populates="passengers")

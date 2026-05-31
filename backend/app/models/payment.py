from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, ForeignKey
from sqlalchemy.types import DECIMAL
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid
from app.database import Base


class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True)
    payment_reference = Column(String(50), unique=True, nullable=False,
                               default=lambda: f"PAY-{uuid.uuid4().hex[:12].upper()}")
    booking_id = Column(Integer, ForeignKey("bookings.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    amount = Column(DECIMAL(10, 2), nullable=False)
    currency = Column(String(3), default="USD")
    payment_method = Column(String(20), nullable=False, default="stripe")
    payment_intent_id = Column(String(255))
    transaction_id = Column(String(255))
    status = Column(String(20), default="pending")   # pending|processing|succeeded|failed|refunded|cancelled
    stripe_charge_id = Column(String(255))
    card_last_four = Column(String(4))
    card_brand = Column(String(50))
    receipt_url = Column(String(500))
    failure_message = Column(Text)
    extra_data = Column(Text)   # renamed from metadata (reserved by SQLAlchemy)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    booking = relationship("Booking", back_populates="payments")
    user = relationship("User", back_populates="payments")


class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True)
    tour_id = Column(Integer, ForeignKey("tours.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    booking_id = Column(Integer, ForeignKey("bookings.id"))
    rating = Column(Integer, nullable=False)
    title = Column(String(255))
    comment = Column(Text, nullable=False)
    photos = Column(Text)
    is_verified = Column(Boolean, default=False)
    is_published = Column(Boolean, default=True)
    helpful_count = Column(Integer, default=0)
    admin_reply = Column(Text)
    admin_reply_at = Column(DateTime)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    tour = relationship("Tour", back_populates="reviews")
    user = relationship("User", back_populates="reviews")

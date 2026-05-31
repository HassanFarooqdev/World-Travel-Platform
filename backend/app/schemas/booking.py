from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, date
from decimal import Decimal


class PassengerCreate(BaseModel):
    first_name: str
    last_name: str
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    passport_number: Optional[str] = None
    nationality: Optional[str] = None
    type: str = "adult"


class BookingCreate(BaseModel):
    tour_id: int
    schedule_id: Optional[int] = None
    num_adults: int = 1
    num_children: int = 0
    travel_date: Optional[date] = None
    special_requests: Optional[str] = None
    passengers: List[PassengerCreate] = []


class BookingResponse(BaseModel):
    id: int
    booking_reference: str
    tour_id: int
    num_adults: int
    num_children: int
    total_amount: Decimal
    final_amount: Decimal
    currency: str
    status: str
    payment_status: str
    travel_date: Optional[date]
    special_requests: Optional[str]
    booking_date: Optional[datetime]
    created_at: Optional[datetime]

    class Config:
        from_attributes = True


class BookingStatusUpdate(BaseModel):
    status: str
    admin_notes: Optional[str] = None
    cancellation_reason: Optional[str] = None


class PaymentCreate(BaseModel):
    booking_id: int
    payment_method: str = "stripe"
    payment_intent_id: Optional[str] = None


class PaymentResponse(BaseModel):
    id: int
    payment_reference: str
    booking_id: int
    amount: Decimal
    currency: str
    payment_method: str
    status: str
    receipt_url: Optional[str]
    created_at: Optional[datetime]

    class Config:
        from_attributes = True

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from typing import Optional, List
from datetime import datetime
import random, string
from app.database import get_db
from app.models.booking import Booking, BookingPassenger
from app.models.tour import Tour
from app.schemas.booking import BookingCreate, BookingResponse, BookingStatusUpdate
from app.api.deps import get_current_user, get_current_admin
from app.models.user import User

router = APIRouter(prefix="/bookings", tags=["Bookings"])


def generate_booking_ref():
    return 'TW' + ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))


@router.post("/", response_model=BookingResponse, status_code=201)
def create_booking(
    booking_data: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    tour = db.query(Tour).filter(Tour.id == booking_data.tour_id).first()
    if not tour:
        raise HTTPException(status_code=404, detail="Tour not found")
    if tour.status != "active":
        raise HTTPException(status_code=400, detail="Tour is not available for booking")
    if tour.available_seats < (booking_data.num_adults + booking_data.num_children):
        raise HTTPException(status_code=400, detail="Not enough seats available")

    # Calculate pricing
    total_participants = booking_data.num_adults + booking_data.num_children
    price = float(tour.discounted_price or tour.price)
    child_price = price * 0.5  # 50% for children
    total = (price * booking_data.num_adults) + (child_price * booking_data.num_children)

    booking = Booking(
        booking_reference=generate_booking_ref(),
        user_id=current_user.id,
        tour_id=booking_data.tour_id,
        schedule_id=booking_data.schedule_id,
        num_adults=booking_data.num_adults,
        num_children=booking_data.num_children,
        total_amount=total,
        discount_amount=0,
        final_amount=total,
        currency="USD",
        status="pending",
        payment_status="unpaid",
        special_requests=booking_data.special_requests,
        travel_date=booking_data.travel_date,
    )
    db.add(booking)

    # Reserve seats
    tour.available_seats -= total_participants
    tour.bookings_count += 1

    db.commit()
    db.refresh(booking)

    # Add passengers
    for passenger in booking_data.passengers:
        p = BookingPassenger(
            booking_id=booking.id,
            **passenger.model_dump()
        )
        db.add(p)
    db.commit()

    return booking


@router.get("/my", response_model=List[dict])
def get_my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    bookings = db.query(Booking).options(
        joinedload(Booking.tour).joinedload(Tour.images)
    ).filter(
        Booking.user_id == current_user.id
    ).order_by(Booking.created_at.desc()).all()

    result = []
    for b in bookings:
        result.append({
            "id": b.id,
            "booking_reference": b.booking_reference,
            "tour_title": b.tour.title if b.tour else "N/A",
            "tour_cover": b.tour.cover_image_url if b.tour else None,
            "destination": b.tour.destination if b.tour else "N/A",
            "num_adults": b.num_adults,
            "num_children": b.num_children,
            "final_amount": float(b.final_amount),
            "currency": b.currency,
            "status": b.status,
            "payment_status": b.payment_status,
            "travel_date": b.travel_date.isoformat() if b.travel_date else None,
            "booking_date": b.booking_date.isoformat() if b.booking_date else None,
        })
    return result


@router.get("/{booking_id}", response_model=BookingResponse)
def get_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    booking = db.query(Booking).filter(Booking.id == booking_id).first()

    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    if booking.user_id != current_user.id and current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Access denied")

    return booking


@router.patch("/{booking_id}/cancel")
def cancel_booking(
    booking_id: int,
    reason: str = "",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    if booking.user_id != current_user.id and current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Access denied")
    if booking.status == "cancelled":
        raise HTTPException(status_code=400, detail="Booking already cancelled")

    # Restore seats
    tour = db.query(Tour).filter(Tour.id == booking.tour_id).first()
    if tour:
        tour.available_seats += (booking.num_adults + booking.num_children)

    booking.status = "cancelled"
    booking.cancelled_at = datetime.utcnow()
    booking.cancellation_reason = reason
    db.commit()

    return {"message": "Booking cancelled successfully"}


# Admin endpoints
@router.get("/admin/all")
def admin_get_all_bookings(
    page: int = 1,
    per_page: int = 20,
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    query = db.query(Booking).options(
        joinedload(Booking.user),
        joinedload(Booking.tour)
    )
    if status:
        query = query.filter(Booking.status == status)

    total = query.count()
    bookings = query.order_by(Booking.created_at.desc()).offset((page-1)*per_page).limit(per_page).all()

    return {
        "data": [{
            "id": b.id,
            "booking_reference": b.booking_reference,
            "user_name": f"{b.user.first_name} {b.user.last_name}" if b.user else "N/A",
            "user_email": b.user.email if b.user else "N/A",
            "tour_title": b.tour.title if b.tour else "N/A",
            "final_amount": float(b.final_amount),
            "status": b.status,
            "payment_status": b.payment_status,
            "travel_date": b.travel_date.isoformat() if b.travel_date else None,
            "booking_date": b.booking_date.isoformat() if b.booking_date else None,
        } for b in bookings],
        "total": total,
        "page": page,
        "pages": (total + per_page - 1) // per_page
    }


@router.patch("/admin/{booking_id}/status")
def admin_update_booking_status(
    booking_id: int,
    data: BookingStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    booking.status = data.status
    if data.admin_notes:
        booking.admin_notes = data.admin_notes
    if data.status == "cancelled" and data.cancellation_reason:
        booking.cancellation_reason = data.cancellation_reason
        booking.cancelled_at = datetime.utcnow()

    db.commit()
    return {"message": "Booking status updated"}

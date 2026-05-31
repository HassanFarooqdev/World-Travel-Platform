from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from datetime import datetime, timedelta
from calendar import monthrange
from pydantic import BaseModel, EmailStr
from typing import Optional
from app.database import get_db
from app.models.user import User
from app.models.tour import Tour
from app.models.booking import Booking
from app.models.payment import Payment
from app.api.deps import get_current_admin, get_current_super_admin
from app.core.security import hash_password

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/dashboard")
def admin_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    # Key statistics
    total_users = db.query(User).filter(User.role == "user").count()
    total_tours = db.query(Tour).count()
    total_bookings = db.query(Booking).count()
    total_revenue = db.query(func.sum(Payment.amount)).filter(
        Payment.status == "succeeded"
    ).scalar() or 0

    # Current month stats
    now = datetime.utcnow()
    month_start = now.replace(day=1, hour=0, minute=0, second=0)
    monthly_bookings = db.query(Booking).filter(
        Booking.created_at >= month_start
    ).count()
    monthly_revenue = db.query(func.sum(Payment.amount)).filter(
        Payment.status == "succeeded",
        Payment.created_at >= month_start
    ).scalar() or 0

    # Recent bookings
    recent_bookings = db.query(Booking).order_by(
        desc(Booking.created_at)
    ).limit(5).all()

    # Top tours by bookings
    top_tours = db.query(Tour).order_by(
        desc(Tour.bookings_count)
    ).limit(5).all()

    # Monthly revenue for last 6 months (date-range query — works on all DBs)
    revenue_data = []
    for i in range(5, -1, -1):
        month = now - timedelta(days=30 * i)
        m_start = datetime(month.year, month.month, 1)
        last_day = monthrange(month.year, month.month)[1]
        m_end = datetime(month.year, month.month, last_day, 23, 59, 59)
        month_rev = db.query(func.sum(Payment.amount)).filter(
            Payment.status == "succeeded",
            Payment.created_at >= m_start,
            Payment.created_at <= m_end,
        ).scalar() or 0
        revenue_data.append({
            "month": month.strftime("%b %Y"),
            "revenue": float(month_rev)
        })

    # Booking status distribution
    booking_statuses = db.query(
        Booking.status, func.count(Booking.id)
    ).group_by(Booking.status).all()

    return {
        "stats": {
            "total_users": total_users,
            "total_tours": total_tours,
            "total_bookings": total_bookings,
            "total_revenue": float(total_revenue),
            "monthly_bookings": monthly_bookings,
            "monthly_revenue": float(monthly_revenue),
        },
        "recent_bookings": [{
            "id": b.id,
            "reference": b.booking_reference,
            "user_id": b.user_id,
            "tour_id": b.tour_id,
            "amount": float(b.final_amount),
            "status": b.status,
            "date": b.created_at.isoformat() if b.created_at else None
        } for b in recent_bookings],
        "top_tours": [{
            "id": t.id,
            "title": t.title,
            "bookings": t.bookings_count,
            "rating": float(t.rating_avg) if t.rating_avg else 0
        } for t in top_tours],
        "revenue_chart": revenue_data,
        "booking_status_chart": [{"status": s, "count": c} for s, c in booking_statuses]
    }


@router.get("/users")
def admin_get_users(
    page: int = 1,
    per_page: int = 20,
    search: str = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    query = db.query(User)
    if search:
        query = query.filter(
            User.email.ilike(f"%{search}%") |
            User.first_name.ilike(f"%{search}%") |
            User.last_name.ilike(f"%{search}%")
        )
    total = query.count()
    users = query.order_by(desc(User.created_at)).offset((page-1)*per_page).limit(per_page).all()

    return {
        "data": [{
            "id": u.id,
            "name": f"{u.first_name} {u.last_name}",
            "email": u.email,
            "phone": u.phone,
            "role": u.role,
            "is_active": u.is_active,
            "created_at": u.created_at.isoformat() if u.created_at else None
        } for u in users],
        "total": total,
        "page": page,
        "pages": (total + per_page - 1) // per_page
    }


@router.patch("/users/{user_id}/toggle-status")
def toggle_user_status(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.is_active = not user.is_active
    db.commit()
    return {"message": f"User {'activated' if user.is_active else 'deactivated'}", "is_active": user.is_active}


# ── Pydantic schemas for owner endpoints ────────────────────────────────────
class RoleUpdate(BaseModel):
    role: str  # "admin" | "user"

class InviteMember(BaseModel):
    first_name: str
    last_name: str
    email: EmailStr
    password: str
    role: str = "admin"   # "admin" | "user"
    phone: Optional[str] = None


# ── Owner-only: update a user's role ────────────────────────────────────────
@router.patch("/users/{user_id}/role")
def update_user_role(
    user_id: int,
    data: RoleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin)
):
    if data.role not in ("admin", "user"):
        raise HTTPException(status_code=400, detail="Role must be 'admin' or 'user'")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot change your own role")
    if user.role == "super_admin":
        raise HTTPException(status_code=403, detail="Cannot change owner's role")

    user.role = data.role
    db.commit()
    db.refresh(user)
    return {
        "message": f"User role updated to {data.role}",
        "id": user.id,
        "role": user.role
    }


# ── Owner-only: create a new admin / staff account ───────────────────────────
@router.post("/invite")
def invite_member(
    data: InviteMember,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin)
):
    if data.role not in ("admin", "user"):
        raise HTTPException(status_code=400, detail="Role must be 'admin' or 'user'")

    existing = db.query(User).filter(User.email == data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    user = User(
        first_name=data.first_name,
        last_name=data.last_name,
        email=data.email,
        phone=data.phone,
        password_hash=hash_password(data.password),
        role=data.role,
        is_active=True,
        is_email_verified=True,  # Admin-created accounts are pre-verified
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return {
        "message": f"Account created for {user.email}",
        "id": user.id,
        "role": user.role
    }


# ── Owner-only: delete a user account ───────────────────────────────────────
@router.delete("/users/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own account")
    if user.role == "super_admin":
        raise HTTPException(status_code=403, detail="Cannot delete owner account")

    db.delete(user)
    db.commit()
    return {"message": "User deleted successfully"}


@router.get("/payments")
def admin_get_payments(
    page: int = 1,
    per_page: int = 20,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    query = db.query(Payment)
    total = query.count()
    payments = query.order_by(desc(Payment.created_at)).offset((page-1)*per_page).limit(per_page).all()

    return {
        "data": [{
            "id": p.id,
            "reference": p.payment_reference,
            "booking_id": p.booking_id,
            "user_id": p.user_id,
            "amount": float(p.amount),
            "currency": p.currency,
            "method": p.payment_method,
            "status": p.status,
            "created_at": p.created_at.isoformat() if p.created_at else None
        } for p in payments],
        "total": total,
        "page": page,
        "pages": (total + per_page - 1) // per_page
    }

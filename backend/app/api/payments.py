from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
import stripe
import json
from app.database import get_db
from app.models.booking import Booking
from app.models.payment import Payment
from app.schemas.booking import PaymentCreate, PaymentResponse
from app.api.deps import get_current_user, get_current_admin
from app.models.user import User
from app.core.config import settings

router = APIRouter(prefix="/payments", tags=["Payments"])
stripe.api_key = settings.STRIPE_SECRET_KEY


DEMO_MODE = (
    not settings.STRIPE_SECRET_KEY
    or settings.STRIPE_SECRET_KEY.startswith("sk_test_your")
    or settings.STRIPE_SECRET_KEY == "sk_test_placeholder"
)


@router.post("/create-intent")
def create_payment_intent(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    booking = db.query(Booking).filter(
        Booking.id == booking_id,
        Booking.user_id == current_user.id
    ).first()

    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    if booking.payment_status == "paid":
        raise HTTPException(status_code=400, detail="Booking already paid")

    # ── Demo / test mode (no real Stripe key) ───────────────────────────────
    if DEMO_MODE:
        import uuid
        demo_intent_id = f"pi_demo_{uuid.uuid4().hex[:16]}"
        payment = Payment(
            booking_id=booking.id,
            user_id=current_user.id,
            amount=booking.final_amount,
            currency=booking.currency,
            payment_method="demo",
            payment_intent_id=demo_intent_id,
            status="pending"
        )
        db.add(payment)
        db.commit()
        return {
            "client_secret": f"{demo_intent_id}_secret_demo",
            "payment_intent_id": demo_intent_id,
            "amount": float(booking.final_amount),
            "currency": booking.currency,
            "publishable_key": "pk_demo",
            "demo": True,
        }

    try:
        # Create Stripe payment intent
        intent = stripe.PaymentIntent.create(
            amount=int(float(booking.final_amount) * 100),  # Convert to cents
            currency=booking.currency.lower(),
            metadata={
                "booking_id": str(booking.id),
                "booking_reference": booking.booking_reference,
                "user_id": str(current_user.id)
            }
        )

        # Create pending payment record
        payment = Payment(
            booking_id=booking.id,
            user_id=current_user.id,
            amount=booking.final_amount,
            currency=booking.currency,
            payment_method="stripe",
            payment_intent_id=intent.id,
            status="pending"
        )
        db.add(payment)
        db.commit()

        return {
            "client_secret": intent.client_secret,
            "payment_intent_id": intent.id,
            "amount": float(booking.final_amount),
            "currency": booking.currency,
            "publishable_key": settings.STRIPE_PUBLISHABLE_KEY
        }
    except stripe.error.StripeError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/confirm")
def confirm_payment(
    payment_intent_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    payment = db.query(Payment).filter(
        Payment.payment_intent_id == payment_intent_id
    ).first()

    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")

    # ── Demo / test mode ────────────────────────────────────────────────────
    if DEMO_MODE or payment_intent_id.startswith("pi_demo_"):
        payment.status = "succeeded"
        payment.receipt_url = None
        booking = db.query(Booking).filter(Booking.id == payment.booking_id).first()
        if booking:
            booking.payment_status = "paid"
            booking.status = "confirmed"
        db.commit()
        return {"status": "succeeded", "message": "Demo payment confirmed successfully"}

    try:
        intent = stripe.PaymentIntent.retrieve(payment_intent_id)

        if intent.status == "succeeded":
            payment.status = "succeeded"
            if intent.latest_charge:
                charge = stripe.Charge.retrieve(intent.latest_charge)
                payment.stripe_charge_id = charge.id
                payment.receipt_url = charge.receipt_url
                if charge.payment_method_details and charge.payment_method_details.card:
                    payment.card_last_four = charge.payment_method_details.card.last4
                    payment.card_brand = charge.payment_method_details.card.brand

            # Update booking payment status
            booking = db.query(Booking).filter(Booking.id == payment.booking_id).first()
            if booking:
                booking.payment_status = "paid"
                booking.status = "confirmed"

            db.commit()
            return {"status": "succeeded", "message": "Payment confirmed successfully"}
        else:
            payment.status = "failed"
            db.commit()
            raise HTTPException(status_code=400, detail=f"Payment not completed: {intent.status}")

    except stripe.error.StripeError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/webhook")
async def stripe_webhook(request: Request, db: Session = Depends(get_db)):
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")

    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
        )
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid payload")
    except stripe.error.SignatureVerificationError:
        raise HTTPException(status_code=400, detail="Invalid signature")

    if event["type"] == "payment_intent.succeeded":
        pi = event["data"]["object"]
        payment = db.query(Payment).filter(Payment.payment_intent_id == pi["id"]).first()
        if payment:
            payment.status = "succeeded"
            booking = db.query(Booking).filter(Booking.id == payment.booking_id).first()
            if booking:
                booking.payment_status = "paid"
                booking.status = "confirmed"
            db.commit()

    elif event["type"] == "payment_intent.payment_failed":
        pi = event["data"]["object"]
        payment = db.query(Payment).filter(Payment.payment_intent_id == pi["id"]).first()
        if payment:
            payment.status = "failed"
            payment.failure_message = pi.get("last_payment_error", {}).get("message", "")
            db.commit()

    return {"received": True}


@router.get("/history")
def get_payment_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    payments = db.query(Payment).filter(
        Payment.user_id == current_user.id
    ).order_by(Payment.created_at.desc()).all()

    return [{
        "id": p.id,
        "payment_reference": p.payment_reference,
        "amount": float(p.amount),
        "currency": p.currency,
        "payment_method": p.payment_method,
        "status": p.status,
        "receipt_url": p.receipt_url,
        "card_last_four": p.card_last_four,
        "card_brand": p.card_brand,
        "created_at": p.created_at.isoformat() if p.created_at else None
    } for p in payments]

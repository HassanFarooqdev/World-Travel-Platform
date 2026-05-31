from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
import uuid
from app.database import get_db
from app.models.tour import Tour
from app.core.config import settings

router = APIRouter(prefix="/chatbot", tags=["Chatbot"])

# Try to import OpenAI
try:
    from openai import OpenAI
    openai_client = OpenAI(api_key=settings.OPENAI_API_KEY) if settings.OPENAI_API_KEY else None
except ImportError:
    openai_client = None


class ChatMessage(BaseModel):
    message: str
    session_id: Optional[str] = None


SYSTEM_PROMPT = """You are TravelBot, an AI travel assistant for TravelWorld - a premium travel and tour management platform.

Your role is to:
1. Help users find and choose the best tour packages
2. Answer frequently asked questions about tours, bookings, and travel
3. Provide travel tips and destination information
4. Guide users through the booking process
5. Recommend packages based on user preferences

Key information about TravelWorld:
- We offer tours worldwide including Bali, Switzerland, Egypt, Japan, Maldives, Africa
- Tour prices range from $999 to $6000+
- We offer group, private, and custom tours
- Payment is secure via Stripe (credit/debit cards)
- Booking can be done entirely online
- WhatsApp support is available for urgent queries
- Cancellation is free up to 7 days before departure

Always be friendly, helpful, and professional. Keep responses concise (under 200 words).
If asked about specific prices or availability, suggest the user check our Tours page for real-time information.
"""

FALLBACK_RESPONSES = {
    "greeting": "Hello! 👋 Welcome to TravelWorld! I'm TravelBot, your personal travel assistant. How can I help you today? I can help you find tour packages, answer booking questions, or provide travel tips!",
    "tours": "We have amazing tours worldwide! 🌍 Some of our popular destinations:\n- 🌴 **Bali, Indonesia** - From $999\n- 🏔️ **Swiss Alps** - From $2,999\n- 🏛️ **Egypt** - From $1,899\n- 🗾 **Japan** - From $2,499\n- 🏝️ **Maldives** - From $3,999\n\nWould you like details on any specific destination?",
    "booking": "Booking is easy! 📋 Here's how:\n1. Browse our **Tours** page\n2. Select your package\n3. Choose travel dates\n4. Fill in passenger details\n5. Complete secure payment\n\nBooking takes just 5 minutes and you'll get instant confirmation!",
    "payment": "We accept all major payment methods: 💳\n- Visa & MasterCard\n- American Express\n- PayPal\n\nAll payments are secured with **Stripe** encryption. Your financial data is always safe!",
    "cancel": "Our cancellation policy: ❌\n- **Free cancellation** up to 7 days before departure\n- 50% refund 3-7 days before departure\n- No refund within 3 days of departure\n\nTo cancel, go to **My Bookings** in your dashboard.",
    "default": "I'd be happy to help! 😊 You can ask me about:\n- 🗺️ **Tour packages** and destinations\n- 📅 **How to book** a tour\n- 💰 **Pricing** information\n- ❌ **Cancellation** policy\n- 📞 **Contact** support\n\nOr visit our [Tours page](/tours) to browse all packages!"
}


def get_fallback_response(message: str) -> str:
    msg_lower = message.lower()
    if any(word in msg_lower for word in ["hello", "hi", "hey", "start"]):
        return FALLBACK_RESPONSES["greeting"]
    elif any(word in msg_lower for word in ["tour", "package", "destination", "travel"]):
        return FALLBACK_RESPONSES["tours"]
    elif any(word in msg_lower for word in ["book", "booking", "reserve", "reservation"]):
        return FALLBACK_RESPONSES["booking"]
    elif any(word in msg_lower for word in ["pay", "payment", "card", "price", "cost"]):
        return FALLBACK_RESPONSES["payment"]
    elif any(word in msg_lower for word in ["cancel", "refund", "cancellation"]):
        return FALLBACK_RESPONSES["cancel"]
    else:
        return FALLBACK_RESPONSES["default"]


@router.post("/message")
def chat(
    chat: ChatMessage,
    db: Session = Depends(get_db)
):
    session_id = chat.session_id or str(uuid.uuid4())

    # Try OpenAI if available
    if openai_client and settings.OPENAI_API_KEY:
        try:
            # Get some tour info to provide context
            tours = db.query(Tour).filter(Tour.status == "active").limit(5).all()
            tours_context = "\n".join([
                f"- {t.title}: {t.destination}, {t.duration_days} days, ${float(t.discounted_price or t.price)}"
                for t in tours
            ])

            response = openai_client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT + f"\n\nCurrent featured tours:\n{tours_context}"},
                    {"role": "user", "content": chat.message}
                ],
                max_tokens=300,
                temperature=0.7
            )
            bot_response = response.choices[0].message.content
        except Exception as e:
            bot_response = get_fallback_response(chat.message)
    else:
        # Use rule-based fallback
        bot_response = get_fallback_response(chat.message)

    return {
        "response": bot_response,
        "session_id": session_id
    }


@router.get("/faqs")
def get_faqs(db: Session = Depends(get_db)):
    # Return static FAQs if table not queried
    return {
        "faqs": [
            {"q": "What is included in tour packages?", "a": "Most packages include accommodation, transportation, guided tours, and breakfasts."},
            {"q": "How do I make a booking?", "a": "Browse tours, select a package, fill passenger details, and pay securely online."},
            {"q": "Can I cancel my booking?", "a": "Yes, free cancellation up to 7 days before departure. Check our cancellation policy."},
            {"q": "What payment methods do you accept?", "a": "We accept all major credit/debit cards via Stripe secure payment."},
            {"q": "Do you offer group discounts?", "a": "Yes! Groups of 10+ get 10% discount, groups of 20+ get 15% discount."},
        ]
    }

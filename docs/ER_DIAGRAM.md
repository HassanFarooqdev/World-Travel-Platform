# 📐 Entity-Relationship Diagram

## Tables & Relationships

```
┌─────────────────┐       ┌──────────────────┐       ┌───────────────────┐
│     USERS       │       │      TOURS        │       │  TOUR_CATEGORIES  │
├─────────────────┤       ├──────────────────┤       ├───────────────────┤
│ id (PK)         │       │ id (PK)           │       │ id (PK)           │
│ first_name      │       │ title             │◄──────│ name              │
│ last_name       │       │ slug              │FK     │ slug              │
│ email (UNIQUE)  │       │ description       │       │ description       │
│ phone           │       │ short_description │       │ icon              │
│ password_hash   │       │ category_id (FK)  │       │ is_active         │
│ role            │       │ destination       │       └───────────────────┘
│ avatar_url      │       │ country           │
│ is_active       │       │ duration_days     │       ┌───────────────────┐
│ created_at      │       │ duration_nights   │       │   TOUR_IMAGES     │
└────────┬────────┘       │ price             │       ├───────────────────┤
         │                │ discounted_price  │◄──────│ id (PK)           │
         │                │ available_seats   │FK     │ tour_id (FK)      │
         │                │ featured          │       │ image_url         │
         │                │ status            │       │ is_primary        │
         │                │ rating_avg        │       └───────────────────┘
         │                └──────┬───────────┘
         │                       │
         │     ┌─────────────────┘
         │     │
         ▼     ▼
┌─────────────────────────┐       ┌───────────────────┐
│        BOOKINGS         │       │ BOOKING_PASSENGERS│
├─────────────────────────┤       ├───────────────────┤
│ id (PK)                 │       │ id (PK)           │
│ booking_reference (UQ)  │◄──────│ booking_id (FK)   │
│ user_id (FK)            │FK     │ first_name        │
│ tour_id (FK)            │       │ last_name         │
│ schedule_id (FK)        │       │ passport_number   │
│ num_adults              │       │ type (adult/child)│
│ num_children            │       └───────────────────┘
│ total_amount            │
│ final_amount            │       ┌───────────────────┐
│ status                  │       │     PAYMENTS      │
│ payment_status          │       ├───────────────────┤
│ travel_date             │◄──────│ id (PK)           │
│ created_at              │FK     │ booking_id (FK)   │
└─────────────────────────┘       │ user_id (FK)      │
                                  │ amount            │
                                  │ payment_method    │
                                  │ payment_intent_id │
                                  │ status            │
                                  │ receipt_url       │
                                  └───────────────────┘

┌─────────────────────────┐       ┌───────────────────────┐
│        REVIEWS          │       │   NEWSLETTER_SUBSCRIBERS│
├─────────────────────────┤       ├───────────────────────┤
│ id (PK)                 │       │ id (PK)               │
│ tour_id (FK)            │       │ email (UNIQUE)        │
│ user_id (FK)            │       │ name                  │
│ booking_id (FK)         │       │ is_active             │
│ rating (1-5)            │       │ subscribed_at         │
│ title                   │       └───────────────────────┘
│ comment                 │
│ is_verified             │       ┌───────────────────────┐
│ created_at              │       │     CHATBOT_LOGS      │
└─────────────────────────┘       ├───────────────────────┤
                                  │ id (PK)               │
                                  │ session_id            │
                                  │ user_id (FK, nullable)│
                                  │ user_message          │
                                  │ bot_response          │
                                  │ created_at            │
                                  └───────────────────────┘
```

## Cardinality

| Relationship | Type |
|---|---|
| User → Bookings | 1:N |
| Tour → Bookings | 1:N |
| Booking → Passengers | 1:N |
| Booking → Payments | 1:N |
| Tour → Images | 1:N |
| Tour → Reviews | 1:N |
| Category → Tours | 1:N |
| User → Reviews | 1:N |
| User → Payments | 1:N |

## Key Constraints

- `users.email` — UNIQUE
- `users.role` — ENUM ('user', 'admin', 'super_admin')
- `bookings.booking_reference` — UNIQUE (format: TW + 8 alphanumeric)
- `payments.payment_reference` — UNIQUE
- `reviews` — UNIQUE (user_id, tour_id) — one review per user per tour
- `newsletter_subscribers.email` — UNIQUE

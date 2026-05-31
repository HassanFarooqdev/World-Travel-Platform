# API Documentation

**Base URL:** `http://localhost:8000/api/v1`  
**Interactive Docs:** `http://localhost:8000/docs` (Swagger UI)

---

## 🔐 Authentication

All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <access_token>
```

### Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Register new user | None |
| POST | `/auth/login` | Login with email/password | None |
| POST | `/auth/refresh` | Refresh access token | Refresh token |
| POST | `/auth/forgot-password` | Request password reset | None |
| POST | `/auth/reset-password` | Reset password with token | None |

#### Register
```json
POST /auth/register
{
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "phone": "+15551234567",
  "password": "SecurePass123"
}
```

#### Login Response
```json
{
  "access_token": "eyJhbGci...",
  "refresh_token": "eyJhbGci...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@example.com",
    "role": "user",
    "is_active": true
  }
}
```

---

## 🗺️ Tours

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/tours` | List tours with filters | None |
| GET | `/tours/featured` | Get featured tours | None |
| GET | `/tours/{slug}` | Get tour by slug | None |
| GET | `/tours/categories` | Get all categories | None |
| POST | `/tours` | Create tour | Admin |
| PUT | `/tours/{id}` | Update tour | Admin |
| DELETE | `/tours/{id}` | Delete tour | Admin |
| POST | `/tours/{id}/images` | Upload tour image | Admin |

#### Query Parameters for GET /tours
```
?page=1&per_page=12
&search=bali
&category=beach-island
&destination=Indonesia
&min_price=500&max_price=3000
&duration=7
&difficulty=easy
&featured=true
&sort_by=price&sort_order=asc
```

---

## 📋 Bookings

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/bookings` | Create booking | User |
| GET | `/bookings/my` | Get my bookings | User |
| GET | `/bookings/{id}` | Get booking details | User/Admin |
| PATCH | `/bookings/{id}/cancel` | Cancel booking | User |
| GET | `/bookings/admin/all` | List all bookings | Admin |
| PATCH | `/bookings/admin/{id}/status` | Update booking status | Admin |

#### Create Booking
```json
POST /bookings
{
  "tour_id": 1,
  "num_adults": 2,
  "num_children": 1,
  "travel_date": "2025-07-15",
  "special_requests": "Vegetarian meals required",
  "passengers": [
    {
      "first_name": "John",
      "last_name": "Doe",
      "type": "adult",
      "nationality": "American",
      "passport_number": "A1234567"
    }
  ]
}
```

---

## 💳 Payments

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/payments/create-intent` | Create Stripe payment intent | User |
| POST | `/payments/confirm` | Confirm payment | User |
| POST | `/payments/webhook` | Stripe webhook | Stripe |
| GET | `/payments/history` | Get payment history | User |

---

## 👤 Users

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/users/me` | Get current user profile | User |
| PUT | `/users/me` | Update profile | User |
| POST | `/users/me/change-password` | Change password | User |
| POST | `/users/me/avatar` | Upload avatar | User |

---

## 🔑 Admin

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/admin/dashboard` | Dashboard analytics | Admin |
| GET | `/admin/users` | List users | Admin |
| PATCH | `/admin/users/{id}/toggle-status` | Toggle user status | Admin |
| GET | `/admin/payments` | List all payments | Admin |

---

## 🤖 Chatbot

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/chatbot/message` | Send message to AI chatbot | None |
| GET | `/chatbot/faqs` | Get FAQ list | None |

#### Send Message
```json
POST /chatbot/message
{
  "message": "What tours do you recommend for families?",
  "session_id": "optional-session-id"
}
```

---

## 📊 Response Formats

### Success Response
```json
{
  "data": {...},
  "total": 100,
  "page": 1,
  "per_page": 12,
  "pages": 9
}
```

### Error Response
```json
{
  "detail": "Error message description"
}
```

### HTTP Status Codes
| Code | Meaning |
|------|---------|
| 200 | OK |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 422 | Validation Error |
| 500 | Server Error |

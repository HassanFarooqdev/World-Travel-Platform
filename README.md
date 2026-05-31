# Travel and Tour Management System

A full-stack web application for managing travel packages, bookings, and payments. Built as a Final Year Project using React, FastAPI, and MySQL.

---

## Features

**User side**
- Register and login with JWT authentication
- Browse and search tour packages with filters (location, price, category, duration)
- Online booking with real-time seat availability
- Booking history and status tracking
- Profile management

**Admin panel**
- Analytics dashboard with charts
- Tour package management (create, edit, delete, image upload)
- Booking management (approve, cancel)
- User management (activate/deactivate accounts)
- Payment and transaction history
- Chatbot FAQ management

**Other**
- AI chatbot assistant (OpenAI or Google Gemini)
- Stripe payment integration
- WhatsApp support link
- Dark/light mode
- Fully responsive layout

---

## Tech Stack

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Frontend  | React (Vite), Tailwind CSS, Framer Motion |
| Backend   | Python, FastAPI, SQLAlchemy             |
| Database  | MySQL                                   |
| Auth      | JWT (access + refresh tokens)           |
| Payments  | Stripe                                  |
| AI        | OpenAI GPT or Google Gemini             |
| Email     | SMTP via Gmail                          |

---

## Project Structure

```
travel-project/
├── frontend/               # React app
│   ├── src/
│   │   ├── components/     # Shared UI components
│   │   ├── pages/
│   │   │   ├── user/       # User-facing pages
│   │   │   └── admin/      # Admin dashboard pages
│   │   ├── context/        # Auth and theme context
│   │   ├── services/       # API calls
│   │   ├── hooks/          # Custom hooks
│   │   └── utils/
│   └── package.json
├── backend/                # FastAPI app
│   ├── app/
│   │   ├── api/            # Route handlers
│   │   ├── models/         # SQLAlchemy models
│   │   ├── schemas/        # Pydantic schemas
│   │   ├── core/           # Config, security
│   │   └── services/       # Business logic
│   ├── main.py
│   ├── seed.py             # Database seeder
│   └── requirements.txt
├── database/
│   └── schema.sql          # MySQL schema
├── docs/
│   ├── API_DOCS.md
│   └── DEPLOYMENT.md
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- Python 3.10+
- MySQL 8.0+

### 1. Database setup

```sql
mysql -u root -p

CREATE DATABASE travel_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE travel_db;
SOURCE database/schema.sql;
```

### 2. Backend setup

```bash
cd backend

python -m venv venv
venv\Scripts\activate       # Windows
# source venv/bin/activate  # Linux/macOS

pip install -r requirements.txt

cp .env.example .env
# Fill in your MySQL password, JWT secret, and API keys in .env

uvicorn main:app --reload --port 8000
```

Seed the database with demo tours and an admin account:

```bash
python seed.py
```

### 3. Frontend setup

```bash
cd frontend

npm install

cp .env.example .env
# VITE_API_URL should point to http://localhost:8000/api/v1

npm run dev
```

### 4. Access

| Service     | URL                          |
|-------------|------------------------------|
| Frontend    | http://localhost:5173         |
| Backend API | http://localhost:8000         |
| Swagger UI  | http://localhost:8000/docs    |

The seed script creates a default admin account — credentials are printed to the terminal when you run it.

---

## API Reference

See [docs/API_DOCS.md](docs/API_DOCS.md) for all endpoints.

Base URL: `http://localhost:8000/api/v1`

| Module   | Endpoints                                      |
|----------|------------------------------------------------|
| Auth     | POST /auth/register, /auth/login, /auth/refresh |
| Tours    | GET /tours, POST /tours, PUT /tours/{id}        |
| Bookings | GET /bookings, POST /bookings                  |
| Payments | POST /payments/create, /payments/confirm        |
| Admin    | GET /admin/dashboard, /admin/users              |
| Chatbot  | POST /chatbot/message                          |

---

## Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for hosting instructions (Vercel, Railway, Render).

---

## Database Schema

See [database/schema.sql](database/schema.sql) for the full schema.

Tables: `users`, `tours`, `tour_images`, `tour_categories`, `bookings`, `booking_passengers`, `payments`, `reviews`, `newsletter_subscribers`, `chatbot_logs`, `faqs`

---

## Author

Hassan Farooq — Final Year Project  
hassanfarooq3579@gmail.com

---

## License

MIT

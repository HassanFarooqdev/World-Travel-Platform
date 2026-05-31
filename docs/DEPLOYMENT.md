# Deployment Guide

## Local Development

### Prerequisites

- Node.js 18+
- Python 3.10+
- MySQL 8.0+

### Step 1: Database setup

```bash
mysql -u root -p

CREATE DATABASE travel_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE travel_db;
SOURCE database/schema.sql;

SHOW TABLES;
```

### Step 2: Backend setup

```bash
cd backend

python -m venv venv
venv\Scripts\activate       # Windows
# source venv/bin/activate  # Linux/macOS

pip install -r requirements.txt

cp .env.example .env
# Edit .env with your MySQL credentials and API keys

uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Swagger UI is available at http://localhost:8000/docs.

### Step 3: Frontend setup

```bash
cd frontend

npm install

cp .env.example .env
# Set VITE_API_URL=http://localhost:8000/api/v1

npm run dev
```

App runs at http://localhost:5173.

---

## Production Deployment

### Frontend — Vercel

1. Push the repo to GitHub.
2. Go to [vercel.com](https://vercel.com) → New Project → import your repo.
3. Set root directory: `frontend`.
4. Add environment variables:
   - `VITE_API_URL` — your backend URL
   - `VITE_STRIPE_PUBLISHABLE_KEY` — live Stripe publishable key
5. Deploy.

### Backend — Railway

1. Go to [railway.app](https://railway.app) → New Project.
2. Add a MySQL plugin for the database.
3. Connect your GitHub repo, set root directory to `backend`.
4. Add all variables from `.env.example` with production values.
5. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`

### Backend — Render

1. Go to [render.com](https://render.com) → New Web Service.
2. Connect your GitHub repo, set root directory to `backend`.
3. Build command: `pip install -r requirements.txt`
4. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Add environment variables.

---

## Environment Variables

### Backend (`backend/.env`)

```env
DATABASE_URL=mysql+pymysql://user:password@host:3306/travel_db
SECRET_KEY=your-256-bit-random-secret-key
ACCESS_TOKEN_EXPIRE_MINUTES=30
STRIPE_SECRET_KEY=sk_live_...
OPENAI_API_KEY=sk-...
MAIL_USERNAME=your@gmail.com
MAIL_PASSWORD=your-app-password
```

### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...
VITE_WHATSAPP_NUMBER=+1234567890
```

---

## Production Security Checklist

- [ ] Generate a strong random `SECRET_KEY` (256-bit minimum)
- [ ] Set `DEBUG=False` in backend `.env`
- [ ] Enable HTTPS
- [ ] Restrict CORS to your frontend domain only
- [ ] Switch to live Stripe keys
- [ ] Enable rate limiting
- [ ] Set up automated database backups

# FastAPI Authentication Site (Cookies + CSRF) + React Frontend

**Ben Friedman**

A full-stack authentication starter:
- **FastAPI backend** using **JWT cookies** (access + refresh)
- **CSRF protection** for unsafe methods (POST/PUT/PATCH/DELETE)
- **Role-based access** (`user` vs `admin`)
- **PostgreSQL + SQLAlchemy**
- **Alembic migrations**
- **React + Vite frontend** with a polished “glass UI” layout

---

## Features

### Backend (FastAPI)
- Login sets **access_token** + **refresh_token** cookies
- Refresh rotates refresh tokens and issues a new access token
- Logout deletes cookies and invalidates refresh token server-side
- CSRF:
  - Backend stores `csrf_token` in a readable cookie
  - Frontend sends it on unsafe requests via `X-CSRF-Token`
- Admin endpoints:
  - List users
  - Promote / demote users

### Frontend (React + Vite)
- Landing page → Login/Register → Home → Dashboard → Admin (if admin)
- Protected routes (`RequireAuth`, `RequireAdmin`)
- Clean UI:
  - layered radial gradients background
  - glass cards
  - readable navbar and buttons

---

## Backend Setup

### 1) Create and activate a virtual environment

**Windows PowerShell**
```powershell
cd app
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

**2) Install dependencies**
pip install -r requirements.txt

**3) Create .env (backend)**
Create app/.env:

database_hostname=localhost
database_port=5432
database_username=postgres
database_password=your_password
database_name=fastapi_auth
secret_key=CHANGE_ME_TO_A_LONG_RANDOM_STRING
algorithm=HS256
access_token_expire_minutes=60
refresh_token_expire_days=7

**4) Run the backend**
uvicorn app.main:app --reload



## Frontend Setup (React + Vite)

### 1) Install dependencies
cd frontend
npm install

**2) Create .env (frontend)**
Create frontend/.env:

VITE_API_URL=http://127.0.0.1:8000

**3) Run the frontend**
npm run dev
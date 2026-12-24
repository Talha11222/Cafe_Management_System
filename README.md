# Cafe House — Cafe Management System

A full-stack café management web application featuring a customer-facing storefront (menu, cart, checkout, table reservations) and role-based portals for **Staff** and **Administrators** (orders, tables, inventory, staff management, financial reports, and AI insights).

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router, Recharts, Three.js / React Three Fiber
- **Backend:** FastAPI, Uvicorn, PyMongo, PyJWT, Argon2 (`pwdlib` / `argon2-cffi`)
- **Database:** MongoDB (local Community Server)

## Prerequisites

Make sure the following are installed on your machine:

- **Python** 3.14+
- **Node.js** (v20+ recommended) and **npm**
- **MongoDB Community Server** (running locally on `127.0.0.1:27017`)

---

## Setup & Running Locally

### 1. Start MongoDB
Ensure the local MongoDB service is running on port `27017`:

```powershell
Start-Service -Name MongoDB
```

### 2. Backend Setup (`Website/Backend`)

Open a terminal in `Website/Backend`:

```powershell
# Create and activate a virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1

# Install Python dependencies
python -m pip install --upgrade pip
pip install -r requirements.txt
```

Create your local `.env` file from the example template:

```powershell
Copy-Item .env.example .env
```

Edit `Website/Backend/.env` and set strong random values for `JWT_SECRET_KEY` and `ADMIN_SETUP_SECRET` (at least 20 characters).

Start the FastAPI server:

```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

- API Health Check: `http://127.0.0.1:8000/api/health`
- Interactive API Docs (Swagger UI): `http://127.0.0.1:8000/docs`

### 3. Frontend Setup (`Website/Frontend`)

Open a **second terminal** in `Website/Frontend`:

```powershell
# Install Node dependencies
npm install

# Start the Vite development server
npm run dev
```

Open **`http://localhost:5173`** in your browser.
*(Optional: create `Website/Frontend/.env` with `VITE_API_URL=http://127.0.0.1:8000` if your backend runs on a different host/port.)*

---

## Database Initialization

On a fresh MongoDB database, initialize the admin account, menu items, and café tables using the backend API (via `http://127.0.0.1:8000/docs` or `curl`):

1. **Create the initial Administrator account** (`POST /api/auth/setup-admin`):
   - Provide `setup_secret` (matching `ADMIN_SETUP_SECRET` in `Website/Backend/.env`), `full_name`, `email`, and `password` (minimum 8 characters).
2. **Log in as Administrator** (`POST /api/auth/login`):
   - Submit your `email` and `password` to receive a JWT `access_token`.
   - In Swagger UI (`/docs`), click **Authorize** and enter the token.
3. **Seed initial menu items** (`POST /api/menu/seed`):
   - Requires Administrator authorization; populates `menu_items` with 9 starter items.
4. **Seed café tables** (`POST /api/tables/seed`):
   - Requires Administrator authorization; creates `Table 1` through `Table 8` in `tables`.

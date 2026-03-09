# Inventory App (Fixed)

A full-stack FastAPI + React app with:

- Landing page that routes to **User Login**, **Admin Login**, and **User Registration**.
- Backend JWT auth with separated **admin** and **user** flows (admin login requires `X-ADMIN-SETUP-TOKEN`).
- CRUD for items with stock status and admin-only mutations.
- Minimal tests for backend and frontend.

## Quickstart

### Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp ../.env.example .env  # set values
uvicorn backend.main:app --reload --port 8080
```

### Frontend (Vite + React)
```bash
cd frontend
npm i
npm run dev
```

Open http://localhost:5173

### Create admin
```bash
curl -X POST http://127.0.0.1:8080/auth/admin/bootstrap  -H 'Content-Type: application/json'  -H 'X-ADMIN-SETUP-TOKEN: <your-setup-token>'  -d '{"email":"admin@example.com","password":"verystrongpassword"}'
```

## Notes
- If you previously ran the app without a `name` column in `users` table, delete `app.db` (development only) or run a migration.

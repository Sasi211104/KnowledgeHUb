# AI-Powered Task & Knowledge Management System

## Tech Stack
- **Backend:** Python, FastAPI, SQLAlchemy, MySQL (PyMySQL)
- **Auth:** JWT (python-jose) + bcrypt password hashing, role-based access control (Admin / User)
- **AI / Semantic Search:** Custom TF-IDF + Truncated SVD (LSA) embedding pipeline (scikit-learn),
  vectors stored & queried via **ChromaDB** (persistent, local, cosine similarity). No external
  embedding/LLM API is used for search — the embedding logic is implemented in
  `backend/app/services/embedding_model.py`.
- **Frontend:** React (Vite), React Router, Axios *(UI overhaul in progress)*

## Architecture (Backend)
```
backend/app/
  core/        # settings, JWT/security helpers, auth dependencies (RBAC)
  db/          # SQLAlchemy engine/session, model registry
  models/      # ORM models: User, Role, Task, Document, ActivityLog
  schemas/     # Pydantic request/response models
  services/    # business logic: embeddings, vector store, analytics, activity logging
  routers/     # API endpoints, grouped by resource
  main.py      # app factory, CORS, startup (creates tables + rebuilds search index)
```

## Database Schema
- `roles` (id, name)
- `users` (id, name, email, password_hash, role_id → roles, created_at)
- `documents` (id, title, filename, filepath, content_text, content_preview, uploaded_by → users, created_at)
- `tasks` (id, title, description, status, assigned_to → users, created_by → users, created_at, updated_at)
- `activity_logs` (id, user_id → users, action, details, created_at)

## API Overview
| Endpoint | Method | Role | Notes |
|---|---|---|---|
| `/auth/login` | POST | Public | Returns JWT + user info |
| `/auth/me` | GET | Any | Current user info |
| `/users` | GET | Admin | For task-assignment dropdown |
| `/tasks` | POST | Admin | Create + assign a task |
| `/tasks?status=&assigned_to=` | GET | Any | Dynamic filtering; users only see their own |
| `/tasks/{id}` | PATCH | Any (own) / Admin | Update status pending↔completed |
| `/documents` | POST | Admin | Upload a `.txt` file, triggers re-embedding |
| `/documents` | GET | Any | List documents |
| `/search` | POST | Any | Semantic search, logs the query |
| `/analytics` | GET | Admin | Task counts, doc/user counts, top search queries |
| `/activity-logs` | GET | Admin | Recent tracked actions (login, search, uploads, task updates) |

## Setup — Backend
1. **MySQL:** create a database matching `DATABASE_URL` in `backend/.env`
   (default: `ai_task_knowledge`, user `sasi`/`sasi` — change these to your own credentials).
2. ```bash
   cd backend
   python -m venv venv
   venv\Scripts\activate        # Windows
   # source venv/bin/activate   # macOS/Linux
   pip install -r requirements.txt
   ```
3. Seed roles/users/sample documents/tasks:
   ```bash
   python seed.py
   ```
4. Run the API:
   ```bash
   uvicorn app.main:app --reload
   ```
   Docs available at `http://127.0.0.1:8000/docs`.

**Demo logins (from seed.py):**
- Admin: `admin@example.com` / `admin123`
- User: `user@example.com` / `user123`

## Setup — Frontend
*(instructions will be added once the UI pass is complete)*

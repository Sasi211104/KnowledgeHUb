# 🚀 AI-Powered Task & Knowledge Management System

An AI-powered knowledge management platform that helps organizations store, search, and manage knowledge documents while allowing administrators to assign tasks and monitor user activities.

The system combines **FastAPI, React, MySQL, JWT Authentication, Role-Based Access Control, and AI-based semantic search** to create a complete full-stack application.

---

# 📌 Project Objective

The objective of this project is to build a minimal enterprise-style knowledge and task management system where:

- Admins can create and manage a knowledge base.
- Admins can upload documents and assign tasks.
- Users can search documents using AI-powered semantic search.
- Users can complete assigned tasks.
- Admins can monitor activities and analytics.

This project demonstrates backend architecture design, database modeling, authentication, AI implementation, and frontend integration.

---

# 🛠️ Tech Stack

## Backend

- Python
- FastAPI
- SQLAlchemy ORM
- MySQL
- PyMySQL
- Pydantic

## Authentication & Security

- JWT Authentication
- python-jose
- bcrypt Password Hashing
- Role-Based Access Control (RBAC)

## AI / Semantic Search

- Scikit-learn
- TF-IDF Vectorization
- Truncated SVD (Latent Semantic Analysis)
- ChromaDB Vector Database
- Cosine Similarity Search

The semantic search engine is implemented internally without depending on external LLM APIs.

Core AI implementation:

```
backend/app/services/embedding_model.py
```

## Frontend

- React.js
- Vite
- React Router
- Axios

---

# 🏗️ System Architecture

```
                 React Frontend
                       |
                       |
                 REST APIs
                       |
                       |
                FastAPI Backend
                       |
       --------------------------------
       |              |               |
    MySQL DB     ChromaDB       AI Pipeline
       |              |               |
 Users / Tasks   Vector Store   Embeddings
 Documents
 Activity Logs
```

---

# 📂 Project Structure

```
KnowledgeHUb/

│
├── backend/
│
│   ├── app/
│   │
│   ├── core/
│   │   ├── config.py
│   │   ├── security.py
│   │   └── dependencies.py
│   │
│   ├── db/
│   │   ├── session.py
│   │   └── base.py
│   │
│   ├── models/
│   │   ├── user.py
│   │   ├── role.py
│   │   ├── task.py
│   │   ├── document.py
│   │   └── activity_log.py
│   │
│   ├── schemas/
│   │
│   ├── services/
│   │   ├── embedding_model.py
│   │   ├── vector_store.py
│   │   ├── analytics.py
│   │   └── activity_logger.py
│   │
│   ├── routers/
│   │   ├── auth.py
│   │   ├── tasks.py
│   │   ├── documents.py
│   │   ├── search.py
│   │   └── analytics.py
│   │
│   └── main.py
│
└── frontend/
    ├── src/
    └── package.json
```

---

# 🗄️ Database Design

The application uses a relational MySQL database with proper primary key and foreign key relationships.

## Roles Table

```
roles

id (PK)
name
```

---

## Users Table

```
users

id (PK)
name
email
password_hash
role_id (FK)
created_at
```

---

## Documents Table

```
documents

id (PK)
title
filename
filepath
content_text
content_preview
uploaded_by (FK)
created_at
```

---

## Tasks Table

```
tasks

id (PK)
title
description
status
assigned_to (FK)
created_by (FK)
created_at
updated_at
```

---

## Activity Logs Table

```
activity_logs

id (PK)
user_id (FK)
action
details
created_at
```

---

# 🔐 Authentication & Authorization

The application implements secure authentication using JWT tokens.

## Roles

### Admin

Admin can:

- Upload documents
- Create tasks
- Assign tasks to users
- View analytics
- View activity logs
- Manage knowledge base


### User

User can:

- Login securely
- Search documents
- View assigned tasks
- Update task status

---

# 🤖 AI Semantic Search Workflow

The system implements custom semantic search without relying on external AI APIs.

Workflow:

```
Document Upload

        ↓

Text Processing

        ↓

TF-IDF Vectorization

        ↓

Truncated SVD
(LSA Embeddings)

        ↓

Store Embeddings

        ↓

ChromaDB Vector Database

        ↓

User Search Query

        ↓

Similarity Matching

        ↓

Relevant Documents Returned
```

---

# 📡 API Documentation

| Endpoint | Method | Access | Description |
|---|---|---|---|
| `/auth/login` | POST | Public | User authentication |
| `/auth/me` | GET | User/Admin | Get current user |
| `/users` | GET | Admin | Get users list |
| `/tasks` | POST | Admin | Create and assign tasks |
| `/tasks` | GET | User/Admin | Get tasks with filtering |
| `/tasks/{id}` | PATCH | User/Admin | Update task status |
| `/documents` | POST | Admin | Upload documents |
| `/documents` | GET | User/Admin | List documents |
| `/search` | POST | User/Admin | AI semantic search |
| `/analytics` | GET | Admin | System analytics |
| `/activity-logs` | GET | Admin | Activity tracking |

---

# ⚙️ Installation & Setup

## Clone Repository

```bash
git clone https://github.com/Sasi211104/KnowledgeHUb.git
```

Navigate:

```bash
cd KnowledgeHUb
```

---

# Backend Setup

Go to backend:

```bash
cd backend
```

Create virtual environment:

```bash
python -m venv venv
```

Activate environment:

### Windows

```bash
venv\Scripts\activate
```

### Linux/Mac

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

---

# Database Configuration

Create MySQL database:

```
ai_task_knowledge
```

Configure environment variables:

```
backend/.env
```

Example:

```
DATABASE_URL=mysql+pymysql://username:password@localhost/ai_task_knowledge

SECRET_KEY=your_secret_key
```

---

# Seed Sample Data

Run:

```bash
python seed.py
```

---

# Run Backend Server

```bash
uvicorn app.main:app --reload
```

API Documentation:

```
http://127.0.0.1:8000/docs
```

---

# Frontend Setup

Navigate:

```bash
cd frontend
```

Install packages:

```bash
npm install
```

Start React application:

```bash
npm run dev
```

---

# 👤 Demo Credentials

## Admin Account

```
Email:
admin@example.com

Password:
admin123
```

---

## User Account

```
Email:
user@example.com

Password:
user123
```

---

# 📊 Analytics Module

Admin dashboard provides:

- Total number of tasks
- Completed tasks count
- Pending tasks count
- Total documents
- User activity tracking
- Most searched queries

---

# ✅ Assignment Requirements Completed

✔ JWT Authentication  
✔ Role-Based Access Control  
✔ MySQL Relational Database  
✔ Document Upload System  
✔ AI Semantic Search  
✔ ChromaDB Vector Storage  
✔ Task Management  
✔ Dynamic Filtering API  
✔ Activity Logging  
✔ Analytics APIs  
✔ React Frontend Integration  

---

# 🚀 Future Enhancements

- PDF document processing
- AI chatbot over uploaded documents
- Advanced embedding models
- Cloud deployment
- Real-time notifications
- Advanced admin dashboard
- Docker containerization

---

# 📸 Screenshots

(Add application screenshots here)

---

# 👨‍💻 Developer

**Sasikanth Bobbara**

Java Full Stack Developer | React | Backend Development | AI Applications

GitHub:
https://github.com/Sasi211104
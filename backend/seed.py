import os
from app.db.session import SessionLocal, Base, engine
from app.db import base  # noqa: F401 registers all models
from app.models.role import Role
from app.models.user import User
from app.models.document import Document
from app.models.task import Task, TaskStatus
from app.core.security import hash_password
from app.core.config import settings

Base.metadata.create_all(bind=engine)

db = SessionLocal()

admin_role = db.query(Role).filter(Role.name == "Admin").first()
user_role = db.query(Role).filter(Role.name == "User").first()

if not admin_role:
    admin_role = Role(name="Admin")
    db.add(admin_role)

if not user_role:
    user_role = Role(name="User")
    db.add(user_role)

db.commit()

admin_role = db.query(Role).filter(Role.name == "Admin").first()
user_role = db.query(Role).filter(Role.name == "User").first()

admin = db.query(User).filter(User.email == "admin@example.com").first()
normal_user = db.query(User).filter(User.email == "user@example.com").first()

if not admin:
    admin = User(
        name="Admin User",
        email="admin@example.com",
        password_hash=hash_password("admin123"),
        role_id=admin_role.id,
    )
    db.add(admin)

if not normal_user:
    normal_user = User(
        name="Normal User",
        email="user@example.com",
        password_hash=hash_password("user123"),
        role_id=user_role.id,
    )
    db.add(normal_user)

db.commit()

# --- Sample documents (so Search/Documents pages aren't empty on first run) ---
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

sample_docs = [
    (
        "onboarding_guide",
        "New Employee Onboarding Guide\n\n"
        "Welcome to the team! On your first day, IT will provision your laptop "
        "and accounts. HR will walk you through benefits enrollment, payroll "
        "setup, and company policies. Please complete all compliance training "
        "modules within your first two weeks.",
    ),
    (
        "leave_policy",
        "Leave Policy\n\n"
        "Employees accrue paid time off monthly. Sick leave, casual leave, and "
        "earned leave are tracked separately. To request leave, submit a "
        "request to your manager at least three working days in advance for "
        "planned absences.",
    ),
    (
        "it_support_faq",
        "IT Support FAQ\n\n"
        "For password resets, use the self-service portal. For hardware "
        "issues, raise a ticket with the IT helpdesk. VPN access is required "
        "for connecting to internal systems while working remotely.",
    ),
]

for filename_base, content in sample_docs:
    existing = db.query(Document).filter(Document.title == filename_base).first()
    if existing:
        continue
    filename = f"{filename_base}.txt"
    stored_path = os.path.join(settings.UPLOAD_DIR, filename)
    with open(stored_path, "w", encoding="utf-8") as f:
        f.write(content)

    doc = Document(
        title=filename_base,
        filename=filename,
        filepath=stored_path,
        content_text=content,
        content_preview=content[:300],
        uploaded_by=admin.id,
    )
    db.add(doc)

db.commit()

# --- Sample tasks ---
if db.query(Task).count() == 0:
    db.add_all(
        [
            Task(
                title="Complete onboarding checklist",
                description="Review the onboarding guide and confirm all steps are done.",
                status=TaskStatus.pending,
                assigned_to=normal_user.id,
                created_by=admin.id,
            ),
            Task(
                title="Submit leave request for next week",
                description="Use the leave policy document as reference.",
                status=TaskStatus.completed,
                assigned_to=normal_user.id,
                created_by=admin.id,
            ),
        ]
    )
    db.commit()

db.close()

print("Seed completed")
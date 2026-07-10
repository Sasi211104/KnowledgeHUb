from collections import Counter
from sqlalchemy.orm import Session

from app.models.task import Task, TaskStatus
from app.models.document import Document
from app.models.user import User
from app.models.activity_log import ActivityLog


def get_analytics(db: Session):
    total_tasks = db.query(Task).count()
    completed_tasks = db.query(Task).filter(Task.status == TaskStatus.completed).count()
    pending_tasks = db.query(Task).filter(Task.status == TaskStatus.pending).count()
    total_documents = db.query(Document).count()
    total_users = db.query(User).count()

    search_logs = (
        db.query(ActivityLog.details)
        .filter(ActivityLog.action == "search")
        .all()
    )
    query_counter = Counter(
        (details or "").strip().lower() for (details,) in search_logs if details
    )
    top_queries = [
        {"query": q, "count": c} for q, c in query_counter.most_common(10)
    ]

    return {
        "total_tasks": total_tasks,
        "completed_tasks": completed_tasks,
        "pending_tasks": pending_tasks,
        "total_documents": total_documents,
        "total_users": total_users,
        "top_search_queries": top_queries,
    }

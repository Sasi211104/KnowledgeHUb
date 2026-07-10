from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User
from app.models.activity_log import ActivityLog
from app.core.deps import require_admin
from app.schemas.activity_log import ActivityLogOut

router = APIRouter(prefix="/activity-logs", tags=["Activity Logs"])


@router.get("", response_model=list[ActivityLogOut])
def list_activity_logs(
    db: Session = Depends(get_db), current_user: User = Depends(require_admin)
):
    logs = (
        db.query(ActivityLog)
        .order_by(ActivityLog.created_at.desc())
        .limit(200)
        .all()
    )
    return [
        ActivityLogOut(
            id=log.id,
            user_id=log.user_id,
            user_name=log.user.name if log.user else None,
            action=log.action,
            details=log.details,
            created_at=log.created_at,
        )
        for log in logs
    ]

# Import all models here so Base.metadata is aware of them
# before create_all() is called in main.py

from app.db.session import Base  # noqa: F401
from app.models.role import Role  # noqa: F401
from app.models.user import User  # noqa: F401
from app.models.task import Task  # noqa: F401
from app.models.document import Document  # noqa: F401
from app.models.activity_log import ActivityLog  # noqa: F401

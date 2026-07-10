from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class DocumentOut(BaseModel):
    id: int
    title: str
    filename: str
    content_preview: Optional[str] = None
    uploaded_by: int
    uploader_name: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}

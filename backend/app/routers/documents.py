import os
import uuid

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.session import get_db
from app.models.document import Document
from app.models.user import User
from app.core.deps import get_current_user, require_admin
from app.schemas.document import DocumentOut
from app.services.activity_service import log_activity
from app.services.vector_store import vector_store

router = APIRouter(prefix="/documents", tags=["Documents"])


def _to_document_out(doc: Document) -> DocumentOut:
    return DocumentOut(
        id=doc.id,
        title=doc.title,
        filename=doc.filename,
        content_preview=doc.content_preview,
        uploaded_by=doc.uploaded_by,
        uploader_name=doc.uploader.name if doc.uploader else None,
        created_at=doc.created_at,
    )


@router.post("", response_model=DocumentOut, status_code=201)
async def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    if not file.filename.lower().endswith(".txt"):
        raise HTTPException(status_code=400, detail="Only .txt files are supported")

    raw_bytes = await file.read()
    try:
        text = raw_bytes.decode("utf-8")
    except UnicodeDecodeError:
        raise HTTPException(status_code=400, detail="File must be UTF-8 encoded text")

    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    stored_name = f"{uuid.uuid4().hex}_{file.filename}"
    stored_path = os.path.join(settings.UPLOAD_DIR, stored_name)
    with open(stored_path, "w", encoding="utf-8") as f:
        f.write(text)

    document = Document(
        title=file.filename.rsplit(".", 1)[0],
        filename=file.filename,
        filepath=stored_path,
        content_text=text,
        content_preview=text[:300],
        uploaded_by=current_user.id,
    )
    db.add(document)
    db.commit()
    db.refresh(document)

    # Re-embed the full document corpus so the new file becomes searchable
    vector_store.rebuild_index(db)

    log_activity(db, current_user.id, "document_upload", f"Uploaded '{document.title}'")

    return _to_document_out(document)


@router.get("", response_model=list[DocumentOut])
def list_documents(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    docs = db.query(Document).order_by(Document.created_at.desc()).all()
    return [_to_document_out(d) for d in docs]

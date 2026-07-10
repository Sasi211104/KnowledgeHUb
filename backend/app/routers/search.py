from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User
from app.core.deps import get_current_user
from app.schemas.search import SearchRequest, SearchResponse, SearchResultItem
from app.services.activity_service import log_activity
from app.services.vector_store import vector_store

router = APIRouter(prefix="/search", tags=["Search"])


@router.post("", response_model=SearchResponse)
def search_documents(
    payload: SearchRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    results = vector_store.search(payload.query, top_k=payload.top_k)

    log_activity(db, current_user.id, "search", payload.query)

    return SearchResponse(
        query=payload.query,
        results=[SearchResultItem(**r) for r in results],
    )

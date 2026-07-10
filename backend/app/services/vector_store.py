"""
Wraps a persistent Chroma collection. We always supply our own embeddings
(produced by EmbeddingModel) on add() and query(), so Chroma is used purely
as a vector store/index - it never generates embeddings itself and never
calls out to the network.
"""

from typing import List
import chromadb
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.document import Document
from app.services.embedding_model import EmbeddingModel

COLLECTION_NAME = "documents"


class VectorStore:
    def __init__(self):
        self.client = chromadb.PersistentClient(path=settings.CHROMA_DIR)
        self.model = EmbeddingModel()
        self.collection = self._reset_collection()

    def _reset_collection(self):
        try:
            self.client.delete_collection(COLLECTION_NAME)
        except Exception:
            pass
        return self.client.create_collection(
            name=COLLECTION_NAME, metadata={"hnsw:space": "cosine"}
        )

    def rebuild_index(self, db: Session):
        """Refits the embedding model over every document and re-populates Chroma.

        Simple/robust approach for MVP scale: recompute the full corpus each
        time a document is added or removed, instead of incremental updates.
        """
        documents: List[Document] = db.query(Document).all()
        self.collection = self._reset_collection()

        if not documents:
            self.model = EmbeddingModel()
            return

        texts = [d.content_text or "" for d in documents]
        embeddings = self.model.fit_transform(texts)

        self.collection.add(
            ids=[str(d.id) for d in documents],
            embeddings=embeddings.tolist(),
            documents=[t[:1000] for t in texts],
            metadatas=[{"document_id": d.id, "title": d.title} for d in documents],
        )

    def search(self, query: str, top_k: int = 5):
        if not self.model.fitted or self.collection.count() == 0:
            return []

        query_embedding = self.model.transform([query])[0]
        results = self.collection.query(
            query_embeddings=[query_embedding.tolist()],
            n_results=min(top_k, self.collection.count()),
        )

        items = []
        ids = results.get("ids", [[]])[0]
        distances = results.get("distances", [[]])[0]
        metadatas = results.get("metadatas", [[]])[0]
        docs = results.get("documents", [[]])[0]

        for i in range(len(ids)):
            distance = distances[i]
            similarity = max(0.0, 1 - distance)  # cosine distance -> similarity
            items.append(
                {
                    "document_id": metadatas[i]["document_id"],
                    "title": metadatas[i]["title"],
                    "snippet": docs[i][:300],
                    "score": round(float(similarity), 4),
                }
            )
        return items


# Single shared instance used by the app (in-memory index rebuilt from MySQL on startup)
vector_store = VectorStore()

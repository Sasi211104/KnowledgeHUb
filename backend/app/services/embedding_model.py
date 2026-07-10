"""
Custom embedding pipeline: TF-IDF vectorization + Truncated SVD (Latent
Semantic Analysis).

This is the "core AI logic" required by the assignment: text is converted
into dense numeric vectors ourselves (no external LLM/embedding API call).
The resulting vectors are what gets stored in the Chroma vector database
and compared at query time via cosine similarity.
"""

from typing import List

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.decomposition import TruncatedSVD


class EmbeddingModel:
    def __init__(self, n_components: int = 128):
        self.n_components = n_components
        self.vectorizer = TfidfVectorizer(stop_words="english", max_features=5000)
        self.svd: TruncatedSVD | None = None
        self.fitted = False

    def fit_transform(self, texts: List[str]) -> np.ndarray:
        tfidf_matrix = self.vectorizer.fit_transform(texts)
        n_samples, n_features = tfidf_matrix.shape

        max_possible = max(min(n_samples, n_features) - 1, 1)
        k = min(self.n_components, max_possible)

        if n_samples > 1 and n_features > 1 and k >= 1 and k < min(n_samples, n_features):
            self.svd = TruncatedSVD(n_components=k, random_state=42)
            embeddings = self.svd.fit_transform(tfidf_matrix)
        else:
            # Not enough data yet to run SVD meaningfully - fall back to raw TF-IDF vectors
            self.svd = None
            embeddings = tfidf_matrix.toarray()

        self.fitted = True
        return embeddings

    def transform(self, texts: List[str]) -> np.ndarray:
        if not self.fitted:
            raise RuntimeError("EmbeddingModel must be fit before calling transform()")
        tfidf_matrix = self.vectorizer.transform(texts)
        if self.svd is not None:
            return self.svd.transform(tfidf_matrix)
        return tfidf_matrix.toarray()

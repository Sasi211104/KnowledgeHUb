import { useState } from "react";
import { Search as SearchIcon } from "lucide-react";
import { searchDocuments } from "../api/client";
import SignalBar from "../components/SignalBar";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchedFor, setSearchedFor] = useState("");

  const runSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await searchDocuments(query.trim());
      setResults(res.data.results);
      setSearchedFor(query.trim());
    } catch (err) {
      setError(err.response?.data?.detail || "Search failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <span className="eyebrow">Semantic search</span>
          <h1>Ask the knowledge base</h1>
          <p className="page-sub">
            Matches are scored by a locally-computed embedding model, not keyword overlap.
          </p>
        </div>
      </div>

      <form onSubmit={runSearch} className="row" style={{ marginBottom: "1.5rem" }}>
        <div style={{ position: "relative", flex: 1 }}>
          <SearchIcon size={16} className="muted" style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" }} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. how do I request time off?"
            style={{
              width: "100%",
              padding: "0.75rem 1rem 0.75rem 2.4rem",
              borderRadius: 8,
              border: "1px solid var(--line)",
              fontSize: "0.95rem",
              fontFamily: "inherit",
            }}
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Searching…" : "Search"}
        </button>
      </form>

      {error && <div className="form-error">{error}</div>}

      {results !== null && (
        <div className="stack">
          <div className="muted" style={{ fontSize: "0.85rem" }}>
            {results.length} result{results.length !== 1 ? "s" : ""} for <strong>"{searchedFor}"</strong>
          </div>

          {results.length === 0 ? (
            <div className="card empty-state">
              <SearchIcon size={22} />
              <strong>No matches</strong>
              <p>Try a different phrasing, or check that documents have been uploaded.</p>
            </div>
          ) : (
            results.map((r) => (
              <div className="card card-pad" key={r.document_id}>
                <div className="spread" style={{ marginBottom: "0.6rem", alignItems: "flex-start" }}>
                  <h3 style={{ fontSize: "1.02rem" }}>{r.title}</h3>
                </div>
                <p className="muted" style={{ fontSize: "0.88rem", marginBottom: "0.9rem" }}>
                  {r.snippet}
                  {r.snippet.length >= 300 ? "…" : ""}
                </p>
                <SignalBar value={r.score} label="relevance" />
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

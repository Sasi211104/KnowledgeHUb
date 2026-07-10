import { useEffect, useRef, useState } from "react";
import { Upload, FileText } from "lucide-react";
import { listDocuments, uploadDocument } from "../api/client";

export default function DocumentsPage() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInput = useRef(null);

  const fetchDocs = () => {
    setLoading(true);
    listDocuments()
      .then((res) => setDocs(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(fetchDocs, []);

  const handleFile = async (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".txt")) {
      setError("Only .txt files are supported.");
      return;
    }
    setError("");
    setUploading(true);
    try {
      await uploadDocument(file);
      fetchDocs();
    } catch (err) {
      setError(err.response?.data?.detail || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <span className="eyebrow">Knowledge base</span>
          <h1>Documents</h1>
          <p className="page-sub">Upload .txt files — they're re-indexed for semantic search automatically.</p>
        </div>
        <button className="btn btn-signal" onClick={() => fileInput.current?.click()} disabled={uploading}>
          <Upload size={16} /> {uploading ? "Uploading…" : "Upload document"}
        </button>
        <input
          ref={fileInput}
          type="file"
          accept=".txt"
          style={{ display: "none" }}
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>

      {error && <div className="form-error">{error}</div>}

      <div
        className="card"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFile(e.dataTransfer.files?.[0]);
        }}
      >
        {loading ? (
          <p className="muted" style={{ padding: "1.5rem" }}>Loading…</p>
        ) : docs.length === 0 ? (
          <div className="empty-state">
            <FileText size={22} />
            <strong>No documents yet</strong>
            <p>Drag a .txt file here, or use the upload button above.</p>
          </div>
        ) : (
          docs.map((d) => (
            <div className="list-row" key={d.id}>
              <FileText size={18} className="muted" style={{ flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{d.title}</div>
                {d.content_preview && (
                  <div className="muted" style={{ fontSize: "0.8rem", marginTop: "0.15rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {d.content_preview}
                  </div>
                )}
              </div>
              <span className="mono muted" style={{ fontSize: "0.72rem", flexShrink: 0 }}>
                {d.uploader_name} · {new Date(d.created_at).toLocaleDateString()}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login as loginRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

const bars = [0.9, 0.65, 0.8, 0.4, 0.7];

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await loginRequest(email, password);
      login(res.data.access_token, res.data.user);
      navigate(res.data.user.role_name === "Admin" ? "/admin" : "/user");
    } catch (err) {
      setError(err.response?.data?.detail || "Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-shell">
      <div className="login-visual">
        <div className="brand" style={{ padding: 0 }}>
          <span className="brand-mark" />
          Vault
        </div>

        <div>
          <h1 style={{ color: "#fff", fontSize: "2.1rem", maxWidth: 420, lineHeight: 1.15 }}>
            Every document, searchable.
            <br />
            Every task, accounted for.
          </h1>
          <p style={{ color: "#b7bad4", marginTop: "1rem", maxWidth: 380, fontSize: "0.95rem" }}>
            Vault indexes your knowledge base with its own embedding pipeline and
            matches it against what your team is actually asking.
          </p>
        </div>

        <div>
          <div className="mono" style={{ color: "#8a8db0", fontSize: "0.72rem", marginBottom: "0.75rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Relevance signal
          </div>
          <div className="login-visual-bars">
            {bars.map((v, i) => (
              <div className="login-visual-bar-track" key={i}>
                <div
                  className="login-visual-bar-fill"
                  style={{ width: `${v * 100}%`, animationDelay: `${i * 0.12}s` }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="login-form-side">
        <div className="login-card">
          <span className="eyebrow">Sign in</span>
          <h2 style={{ marginBottom: "1.75rem" }}>Welcome back</h2>

          {error && <div className="form-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-signal" style={{ width: "100%", justifyContent: "center" }} disabled={loading}>
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <div className="demo-creds">
            admin@example.com / admin123 (Admin)
            <br />
            user@example.com / user123 (User)
          </div>
        </div>
      </div>
    </div>
  );
}

// The recurring "signal bar" motif: a horizontal meter that visualizes a
// score (0-1) or a relative count. Used for search relevance and for the
// analytics bar chart, so the same visual language represents "how strongly
// the AI matched this" everywhere it shows up.
export default function SignalBar({ value, label, showScore = true }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;

  return (
    <div className="signal-row">
      {label && <span className="mono muted" style={{ fontSize: "0.78rem", minWidth: 0 }}>{label}</span>}
      <div className="signal-bar-track" style={{ flex: 1 }}>
        <div className="signal-bar-fill" style={{ width: `${pct}%` }} />
      </div>
      {showScore && <span className="signal-score">{pct.toFixed(0)}%</span>}
    </div>
  );
}

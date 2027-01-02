import { useState } from "react";
import { Zap, CheckCircle2, AlertTriangle } from "lucide-react";
import { webhookService } from "../services/webhookService.js";
import "./AlertSimulator.css";

export default function AlertSimulator({ onAlertSent }) {
  const [form, setForm] = useState({
    serviceName: "Payment Gateway",
    title: "Payment API 504 Timeout",
    description: "Checkout endpoint returning 504 Gateway Timeout for >15% of requests.",
    severity: "Critical",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await webhookService.sendAlert({
        ...form,
        source: "RiseOps-Simulator",
      });
      setResult(res);
      if (onAlertSent) onAlertSent(res.data.incident);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="sim-card" onSubmit={handleSubmit}>
      <div className="sim-header">
        <div>
          <h3 className="sim-title">Webhook Alert Simulator</h3>
          <p className="sim-subtitle">
            Sends a live payload to <code>POST /api/webhooks/alerts</code>. Submit twice to test deduplication.
          </p>
        </div>
        <button type="submit" className="sim-btn" disabled={loading}>
          <Zap size={14} />
          {loading ? "Sending..." : "Trigger Alert"}
        </button>
      </div>

      <div className="sim-grid">
        <input
          className="sim-input"
          name="serviceName"
          value={form.serviceName}
          onChange={handleChange}
          placeholder="Service Name (e.g., Payment Gateway)"
          required
        />
        <select
          className="sim-select"
          name="severity"
          value={form.severity}
          onChange={handleChange}
        >
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      <input
        className="sim-input"
        name="title"
        value={form.title}
        onChange={handleChange}
        placeholder="Alert Title"
        required
      />

      {error && (
        <div className="sim-feedback sim-feedback--error">
          <AlertTriangle size={14} /> {error}
        </div>
      )}

      {result && (
        <div className="sim-feedback sim-feedback--success">
          <div className="sim-feedback-title">
            <CheckCircle2 size={14} /> {result.message}
          </div>
          <div className="sim-feedback-meta">
            ID: {result.data.incident.incidentNumber} | Status: {result.data.incident.status} | Occurrences: ×{result.data.incident.occurrenceCount}
          </div>
        </div>
      )}
    </form>
  );
}
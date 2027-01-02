import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Play, ShieldCheck } from "lucide-react";
import { incidentService } from "../services/incidentService";
import { useAuth } from "../context/AuthContext";
import { SeverityBadge, StatusBadge } from "../components/Badges";
import "./IncidentDetailPage.css";

export default function IncidentDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [incident, setIncident] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Note form state
  const [noteCategory, setNoteCategory] = useState("Symptom");
  const [noteText, setNoteText] = useState("");

  // Resolve modal state
  const [showResolve, setShowResolve] = useState(false);
  const [resolveForm, setResolveForm] = useState({
    rootCause: "",
    actionsTaken: "",
    resolutionSummary: "",
  });

  const fetchDetail = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await incidentService.getById(id);
      setIncident(res.data.incident);
      setTimeline(res.data.timeline);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const handleStatusChange = async (nextStatus) => {
    setActionLoading(true);
    setError(null);
    try {
      const res = await incidentService.updateStatus(id, nextStatus);
      setIncident(res.data.incident);
      setTimeline(res.data.timeline);
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setActionLoading(true);
    setError(null);
    try {
      const res = await incidentService.addNote(id, {
        category: noteCategory,
        note: noteText,
      });
      setIncident(res.data.incident);
      setTimeline(res.data.timeline);
      setNoteText("");
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleResolveSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      const res = await incidentService.resolve(id, resolveForm);
      setIncident(res.data.incident);
      setTimeline(res.data.timeline);
      setShowResolve(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="state-box">Loading incident...</div>;
  if (!incident) return <div className="error-banner">{error || "Incident not found"}</div>;

  const isOwnerOrAdmin =
    incident.assignedEngineer?._id === user?._id || user?.role === "Admin";

  return (
    <div>
      <div className="detail-breadcrumb">
        <Link to="/" className="back-link">
          <ArrowLeft size={14} /> Incidents
        </Link>
        <span>/</span>
        <span className="mono">{incident.incidentNumber}</span>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="detail-grid">
        {/* Left Fluid Column */}
        <div className="detail-main">
          <div className="detail-header">
            <div>
              <div className="detail-id">{incident.incidentNumber}</div>
              <h1 className="detail-title">{incident.title}</h1>
              <p className="detail-desc">{incident.description}</p>
            </div>

            {isOwnerOrAdmin && (
              <div className="action-bar">
                {incident.status === "Open" && (
                  <button
                    className="btn-primary"
                    disabled={actionLoading}
                    onClick={() => handleStatusChange("Acknowledged")}
                  >
                    <ShieldCheck size={14} /> Acknowledge
                  </button>
                )}

                {incident.status === "Acknowledged" && (
                  <button
                    className="btn-primary"
                    disabled={actionLoading}
                    onClick={() => handleStatusChange("Investigating")}
                  >
                    <Play size={14} /> Start Investigation
                  </button>
                )}

                {incident.status === "Investigating" && (
                  <button
                    className="btn-primary"
                    disabled={actionLoading}
                    onClick={() => setShowResolve(true)}
                  >
                    <CheckCircle2 size={14} /> Resolve
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Resolution Banner (if resolved) */}
          {incident.status === "Resolved" && (
            <div className="resolution-banner">
              <h3><CheckCircle2 size={15} /> Incident Resolved</h3>
              <div className="resolution-row"><strong>Root Cause:</strong> {incident.rootCause}</div>
              <div className="resolution-row"><strong>Actions Taken:</strong> {incident.actionsTaken}</div>
              <div className="resolution-row"><strong>Summary:</strong> {incident.resolutionSummary}</div>
            </div>
          )}

          {/* Add Investigation Note (active incidents only) */}
          {incident.status !== "Resolved" && isOwnerOrAdmin && (
            <form className="note-form" onSubmit={handleAddNote}>
              <div className="note-form-top">
                <select
                  className="filter-select"
                  value={noteCategory}
                  onChange={(e) => setNoteCategory(e.target.value)}
                >
                  <option value="Symptom">Symptom</option>
                  <option value="Cause">Cause</option>
                  <option value="Action">Action</option>
                  <option value="Next Step">Next Step</option>
                  <option value="General">General</option>
                </select>
              </div>
              <textarea
                className="note-textarea"
                placeholder="Log investigation findings, commands run, or next steps..."
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                required
              />
              <div className="note-form-actions">
                <button type="submit" className="btn-secondary" disabled={actionLoading}>
                  Add Investigation Note
                </button>
              </div>
            </form>
          )}

          {/* Chronological Audit Timeline */}
          <h2 className="section-label">Activity & Audit Timeline</h2>
          <div className="timeline">
            {timeline.map((ev) => (
              <div key={ev._id} className="timeline-item">
                <span className={`timeline-dot ${ev.action === "INCIDENT_RESOLVED" ? "timeline-dot--accent" : ""}`} />
                <div className="timeline-text">{ev.description}</div>
                <div className="timeline-meta">
                  {ev.actor ? ev.actor.name : "System"} · {new Date(ev.createdAt).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Linear-Style Property Inspector */}
        <aside className="inspector">
          <h2 className="section-label">Properties</h2>
          <div className="inspector-row">
            <span className="inspector-key">Status</span>
            <StatusBadge status={incident.status} />
          </div>
          <div className="inspector-row">
            <span className="inspector-key">Severity</span>
            <SeverityBadge severity={incident.severity} />
          </div>
          <div className="inspector-row">
            <span className="inspector-key">Service</span>
            <span className="inspector-val">{incident.service?.name}</span>
          </div>
          <div className="inspector-row">
            <span className="inspector-key">Assigned To</span>
            <span className="inspector-val">{incident.assignedEngineer?.name}</span>
          </div>
          <div className="inspector-row">
            <span className="inspector-key">Occurrences</span>
            <span className="inspector-val mono">×{incident.occurrenceCount}</span>
          </div>
          <div className="inspector-row">
            <span className="inspector-key">Created</span>
            <span className="inspector-val mono">
              {new Date(incident.createdAt).toLocaleDateString()}
            </span>
          </div>
          {incident.resolvedAt && (
            <div className="inspector-row">
              <span className="inspector-key">Resolved</span>
              <span className="inspector-val mono">
                {new Date(incident.resolvedAt).toLocaleDateString()}
              </span>
            </div>
          )}
        </aside>
      </div>

      {/* Resolve Incident Modal */}
      {showResolve && (
        <div className="modal-backdrop">
          <form className="modal-card" onSubmit={handleResolveSubmit}>
            <h2 className="modal-title">Resolve {incident.incidentNumber}</h2>

            <div className="modal-field">
              <label>Root Cause *</label>
              <textarea
                className="note-textarea"
                value={resolveForm.rootCause}
                onChange={(e) => setResolveForm({ ...resolveForm, rootCause: e.target.value })}
                required
              />
            </div>

            <div className="modal-field">
              <label>Actions Taken *</label>
              <textarea
                className="note-textarea"
                value={resolveForm.actionsTaken}
                onChange={(e) => setResolveForm({ ...resolveForm, actionsTaken: e.target.value })}
                required
              />
            </div>

            <div className="modal-field">
              <label>Resolution Summary *</label>
              <textarea
                className="note-textarea"
                value={resolveForm.resolutionSummary}
                onChange={(e) => setResolveForm({ ...resolveForm, resolutionSummary: e.target.value })}
                required
              />
            </div>

            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={() => setShowResolve(false)}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={actionLoading}>
                {actionLoading ? "Resolving..." : "Confirm Resolution"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
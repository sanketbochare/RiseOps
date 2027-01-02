import { useState, useEffect, useCallback } from "react";
import { Plus } from "lucide-react";
import { serviceRegistry } from "../services/serviceRegistry";

const HEALTH_PILL = {
  Healthy: "pill--resolved",
  Degraded: "pill--medium",
  Down: "pill--critical",
};

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [engineers, setEngineers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    primaryEngineer: "",
    backupEngineer: "",
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [svcRes, engRes] = await Promise.all([
        serviceRegistry.getAll(),
        serviceRegistry.getEngineers(),
      ]);
      setServices(svcRes.data.services);
      setEngineers(engRes.data.users);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await serviceRegistry.create(form);
      setShowModal(false);
      setForm({ name: "", description: "", primaryEngineer: "", backupEngineer: "" });
      fetchData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="dash-header">
        <h1 className="dash-title">Services Registry</h1>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={14} /> Register Service
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="table-wrap">
        {loading ? (
          <div className="state-box">Loading services...</div>
        ) : services.length === 0 ? (
          <div className="state-box">No services registered yet.</div>
        ) : (
          <table className="inc-table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Health</th>
                <th>Primary Owner</th>
                <th>Backup Owner</th>
              </tr>
            </thead>
            <tbody>
              {services.map((svc) => (
                <tr key={svc._id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{svc.name}</div>
                    {svc.description && <div className="inc-service">{svc.description}</div>}
                  </td>
                  <td>
                    <span className={`pill ${HEALTH_PILL[svc.status] || "pill--neutral"}`}>
                      {svc.status}
                    </span>
                  </td>
                  <td>{svc.primaryEngineer?.name || "—"}</td>
                  <td>{svc.backupEngineer?.name || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <form className="modal-card" onSubmit={handleSubmit}>
            <h2 className="modal-title">Register New Service</h2>

            <div className="modal-field">
              <label>Service Name *</label>
              <input
                className="sim-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Auth Service"
                required
              />
            </div>

            <div className="modal-field">
              <label>Description</label>
              <input
                className="sim-input"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="What this service owns"
              />
            </div>

            <div className="modal-field">
              <label>Primary Engineer *</label>
              <select
                className="sim-select"
                value={form.primaryEngineer}
                onChange={(e) => setForm({ ...form, primaryEngineer: e.target.value })}
                required
              >
                <option value="">Select primary owner...</option>
                {engineers.map((eng) => (
                  <option key={eng._id} value={eng._id}>
                    {eng.name} ({eng.role})
                  </option>
                ))}
              </select>
            </div>

            <div className="modal-field">
              <label>Backup Engineer (Optional)</label>
              <select
                className="sim-select"
                value={form.backupEngineer}
                onChange={(e) => setForm({ ...form, backupEngineer: e.target.value })}
              >
                <option value="">None</option>
                {engineers
                  .filter((eng) => eng._id !== form.primaryEngineer)
                  .map((eng) => (
                    <option key={eng._id} value={eng._id}>
                      {eng.name} ({eng.role})
                    </option>
                  ))}
              </select>
            </div>

            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? "Saving..." : "Register Service"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
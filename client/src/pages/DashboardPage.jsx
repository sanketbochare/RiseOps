import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Zap, RefreshCw, X } from "lucide-react";
import { incidentService } from "../services/incidentService";
import { SeverityBadge, StatusBadge } from "../components/Badges";
import AlertSimulator from "../components/AlertSimulator";
import "./DashboardPage.css";

export default function DashboardPage() {
  const [stats, setStats] = useState({ total: 0, open: 0, investigating: 0, critical: 0, resolved: 0 });
  const [incidents, setIncidents] = useState([]);
  const [filters, setFilters] = useState({ status: "", severity: "" });
  const [showSimulator, setShowSimulator] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, listRes] = await Promise.all([
        incidentService.getStats(),
        incidentService.getAll(filters),
      ]);
      setStats(statsRes.data.stats);
      setIncidents(listRes.data.incidents);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleFilterChange = (e) => {
    setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div>
      <div className="dash-header">
        <h1 className="dash-title">Incidents</h1>
        <div className="dash-actions">
          <button className="btn-secondary" onClick={fetchDashboard}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button className="btn-primary" onClick={() => setShowSimulator((s) => !s)}>
            {showSimulator ? <X size={14} /> : <Zap size={14} />}
            {showSimulator ? "Close Simulator" : "Simulate Alert"}
          </button>
        </div>
      </div>

      {/* Compact 5-Cell KPI Strip */}
      <div className="kpi-strip">
        <div className="kpi-cell">
          <div className="kpi-label">Total</div>
          <div className="kpi-value">{stats.total}</div>
        </div>
        <div className="kpi-cell">
          <div className="kpi-label">Open</div>
          <div className="kpi-value">{stats.open}</div>
        </div>
        <div className="kpi-cell">
          <div className="kpi-label">Investigating</div>
          <div className="kpi-value">{stats.investigating}</div>
        </div>
        <div className="kpi-cell">
          <div className="kpi-label">Active Critical</div>
          <div className="kpi-value kpi-value--critical">{stats.critical}</div>
        </div>
        <div className="kpi-cell">
          <div className="kpi-label">Resolved</div>
          <div className="kpi-value kpi-value--resolved">{stats.resolved}</div>
        </div>
      </div>

      {showSimulator && (
        <div className="sim-drawer">
          <AlertSimulator onAlertSent={fetchDashboard} />
        </div>
      )}

      {/* Filter Bar */}
      <div className="filter-bar">
        <select className="filter-select" name="status" value={filters.status} onChange={handleFilterChange}>
          <option value="">All Statuses</option>
          <option value="Open">Open</option>
          <option value="Acknowledged">Acknowledged</option>
          <option value="Investigating">Investigating</option>
          <option value="Handoff Pending">Handoff Pending</option>
          <option value="Resolved">Resolved</option>
        </select>

        <select className="filter-select" name="severity" value={filters.severity} onChange={handleFilterChange}>
          <option value="">All Severities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        {(filters.status || filters.severity) && (
          <button className="btn-secondary" onClick={() => setFilters({ status: "", severity: "" })}>
            Clear
          </button>
        )}
      </div>

      {error && <div className="error-banner">{error}</div>}

      {/* Flat Incident Table */}
      <div className="table-wrap">
        {loading ? (
          <div className="state-box">Loading incidents...</div>
        ) : incidents.length === 0 ? (
          <div className="state-box">No incidents match the current filters.</div>
        ) : (
          <table className="inc-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Severity</th>
                <th>Incident & Service</th>
                <th>Status</th>
                <th>Assigned To</th>
                <th>Occurrences</th>
                <th>Updated</th>
              </tr>
            </thead>
            <tbody>
              {incidents.map((inc) => (
                <tr
                  key={inc._id}
                  className="inc-row"
                  onClick={() => navigate(`/incidents/${inc._id}`)}
                >
                  <td className="mono">{inc.incidentNumber}</td>
                  <td><SeverityBadge severity={inc.severity} /></td>
                  <td>
                    <div>{inc.title}</div>
                    <div className="inc-service">{inc.service?.name || "Unknown Service"}</div>
                  </td>
                  <td><StatusBadge status={inc.status} /></td>
                  <td>{inc.assignedEngineer?.name || "Unassigned"}</td>
                  <td className="mono">×{inc.occurrenceCount}</td>
                  <td className="mono">{new Date(inc.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
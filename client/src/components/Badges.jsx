import "./Badges.css";

const SEVERITY_CLASS = {
  Critical: "pill--critical",
  High: "pill--high",
  Medium: "pill--medium",
  Low: "pill--low",
};

const STATUS_CLASS = {
  Open: "pill--critical",
  Acknowledged: "pill--medium",
  Investigating: "pill--low",
  "Handoff Pending": "pill--high",
  Resolved: "pill--resolved",
};

export function SeverityBadge({ severity }) {
  return <span className={`pill ${SEVERITY_CLASS[severity] || "pill--neutral"}`}>{severity}</span>;
}

export function StatusBadge({ status }) {
  return <span className={`pill ${STATUS_CLASS[status] || "pill--neutral"}`}>{status}</span>;
}
import Incident from "../models/Incident.js";
import "../models/Service.js";
import "../models/User.js";

export const getIncidents = async ({ status, severity, service } = {}) => {
  const filter = {};
  if (status) filter.status = status;
  if (severity) filter.severity = severity;
  if (service) filter.service = service;

  return Incident.find(filter)
    .populate("service", "name status")
    .populate("assignedEngineer", "name email role")
    .sort({ createdAt: -1 });
};

export const getDashboardStats = async () => {
  const [total, open, investigating, critical, resolved] = await Promise.all([
    Incident.countDocuments(),
    Incident.countDocuments({ status: "Open" }),
    Incident.countDocuments({ status: "Investigating" }),
    Incident.countDocuments({ severity: "Critical", isActive: true }),
    Incident.countDocuments({ status: "Resolved" }),
  ]);

  return { total, open, investigating, critical, resolved };
};

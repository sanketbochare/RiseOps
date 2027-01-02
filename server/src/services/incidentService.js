import Incident from "../models/Incident.js";
import Service from "../models/Service.js";
import AuditEvent from "../models/AuditEvent.js";
import AppError from "../utils/AppError.js";
import "../models/User.js";

const ALLOWED_TRANSITIONS = {
  Open: ["Acknowledged"],
  Acknowledged: ["Investigating"],
  Investigating: ["Resolved"],
  "Handoff Pending": [],
  Resolved: [],
};

const assertOwnerOrAdmin = (incident, user) => {
  const isOwner = incident.assignedEngineer?.toString() === user._id.toString();
  const isAdmin = user.role === "Admin";
  if (!isOwner && !isAdmin) {
    throw new AppError("Only the assigned engineer or an Admin can perform this action", 403);
  }
};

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

export const getIncidentById = async (incidentId) => {
  const incident = await Incident.findById(incidentId)
    .populate("service", "name status")
    .populate("assignedEngineer", "name email role")
    .populate("resolvedBy", "name email role")
    .populate("investigationNotes.author", "name email role");

  if (!incident) {
    throw new AppError("Incident not found", 404);
  }

  const timeline = await AuditEvent.find({ incident: incident._id })
    .populate("actor", "name email role")
    .sort({ createdAt: -1 });

  return { incident, timeline };
};

export const transitionIncidentStatus = async (incidentId, nextStatus, user) => {
  const incident = await Incident.findById(incidentId);
  if (!incident) throw new AppError("Incident not found", 404);

  assertOwnerOrAdmin(incident, user);

  const allowed = ALLOWED_TRANSITIONS[incident.status] || [];
  if (!allowed.includes(nextStatus)) {
    throw new AppError(
      `Invalid status transition from "${incident.status}" to "${nextStatus}"`,
      400
    );
  }

  const prevStatus = incident.status;
  incident.status = nextStatus;
  if (nextStatus === "Acknowledged" && !incident.acknowledgedAt) {
    incident.acknowledgedAt = new Date();
  }
  await incident.save();

  await AuditEvent.create({
    incident: incident._id,
    actor: user._id,
    action: "STATUS_CHANGED",
    description: `${user.name} changed status from ${prevStatus} to ${nextStatus}`,
    metadata: { from: prevStatus, to: nextStatus },
  });

  return getIncidentById(incident._id);
};

export const addInvestigationNote = async (incidentId, { category, note }, user) => {
  const incident = await Incident.findById(incidentId);
  if (!incident) throw new AppError("Incident not found", 404);

  if (incident.status === "Resolved") {
    throw new AppError("Cannot add notes to a resolved incident", 400);
  }

  assertOwnerOrAdmin(incident, user);

  incident.investigationNotes.push({
    author: user._id,
    category,
    note,
    createdAt: new Date(),
  });
  await incident.save();

  await AuditEvent.create({
    incident: incident._id,
    actor: user._id,
    action: "NOTE_ADDED",
    description: `${user.name} added a [${category}] note: "${note}"`,
    metadata: { category },
  });

  return getIncidentById(incident._id);
};

export const resolveIncident = async (
  incidentId,
  { rootCause, actionsTaken, resolutionSummary },
  user
) => {
  const incident = await Incident.findById(incidentId);
  if (!incident) throw new AppError("Incident not found", 404);

  assertOwnerOrAdmin(incident, user);

  if (incident.status !== "Investigating") {
    throw new AppError(
      `Incident must be in "Investigating" state before resolving (currently "${incident.status}")`,
      400
    );
  }

  incident.status = "Resolved";
  incident.isActive = false;
  incident.rootCause = rootCause;
  incident.actionsTaken = actionsTaken;
  incident.resolutionSummary = resolutionSummary;
  incident.resolvedBy = user._id;
  incident.resolvedAt = new Date();
  await incident.save();

  const remainingActive = await Incident.countDocuments({
    service: incident.service,
    isActive: true,
  });
  if (remainingActive === 0) {
    await Service.findByIdAndUpdate(incident.service, { status: "Healthy" });
  }

  await AuditEvent.create({
    incident: incident._id,
    actor: user._id,
    action: "INCIDENT_RESOLVED",
    description: `${user.name} resolved ${incident.incidentNumber}: ${resolutionSummary}`,
    metadata: { rootCause },
  });

  return getIncidentById(incident._id);
};
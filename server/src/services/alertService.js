import Service from "../models/Service.js";
import Alert from "../models/Alert.js";
import Incident from "../models/Incident.js";
import Counter from "../models/Counter.js";
import AuditEvent from "../models/AuditEvent.js";
import AppError from "../utils/AppError.js";
import "../models/User.js";
const getNextIncidentNumber = async () => {
  const counter = await Counter.findByIdAndUpdate(
    "incident",
    { $inc: { seq: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );
  return `INC-${1000 + counter.seq}`;
};

export const ingestAlert = async (payload) => {
  // 1. Find the configured service (case-insensitive)
  const service = await Service.findOne({
    name: new RegExp(`^${payload.serviceName}$`, "i"),
  }).populate("primaryEngineer", "name email role");

  if (!service) {
    throw new AppError(
      `Service "${payload.serviceName}" not found in registry`,
      404,
    );
  }

  // 2. Deterministic fingerprint fallback
  const fingerprint =
    payload.fingerprint?.toLowerCase() ||
    `${service._id}:${payload.title.toLowerCase()}:${payload.severity}`;

  // 3. Always record the raw incoming Alert
  const alert = await Alert.create({
    service: service._id,
    title: payload.title,
    description: payload.description,
    severity: payload.severity,
    source: payload.source,
    fingerprint,
  });

  // 4. Concurrency-safe Incident creation (relies on partial unique index)
  try {
    const incidentNumber = await getNextIncidentNumber();

    const incident = await Incident.create({
      incidentNumber,
      title: payload.title,
      description: payload.description,
      service: service._id,
      fingerprint,
      severity: payload.severity,
      status: "Open",
      isActive: true,
      assignedEngineer: service.primaryEngineer._id,
      originatingAlert: alert._id,
      occurrenceCount: 1,
    });

    alert.incident = incident._id;
    alert.processedStatus = "Created";
    await alert.save();

    // Update service health based on severity
    if (payload.severity === "Critical") {
      service.status = "Down";
      await service.save();
    } else if (payload.severity === "High" && service.status === "Healthy") {
      service.status = "Degraded";
      await service.save();
    }

    await AuditEvent.create({
      incident: incident._id,
      actor: null, // System webhook action
      action: "INCIDENT_CREATED",
      description: `Incident ${incidentNumber} created from ${payload.source} and auto-assigned to ${service.primaryEngineer.name}`,
      metadata: { alertId: alert._id, severity: payload.severity },
    });

    const populatedIncident = await Incident.findById(incident._id)
      .populate("service", "name status")
      .populate("assignedEngineer", "name email role");

    return { deduplicated: false, incident: populatedIncident, alert };
  } catch (error) {
    // 5. Catch MongoDB duplicate key error (11000) -> Deduplicate!
    if (error.code === 11000) {
      const existingIncident = await Incident.findOneAndUpdate(
        { service: service._id, fingerprint, isActive: true },
        { $inc: { occurrenceCount: 1 } },
        { new: true },
      )
        .populate("service", "name status")
        .populate("assignedEngineer", "name email role");

      alert.incident = existingIncident._id;
      alert.processedStatus = "Deduplicated";
      await alert.save();

      await AuditEvent.create({
        incident: existingIncident._id,
        actor: null,
        action: "ALERT_DEDUPLICATED",
        description: `Duplicate alert merged (occurrence #${existingIncident.occurrenceCount})`,
        metadata: { alertId: alert._id },
      });

      return { deduplicated: true, incident: existingIncident, alert };
    }
    throw error;
  }
};

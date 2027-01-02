import {
  getIncidents,
  getDashboardStats,
  getIncidentById,
  transitionIncidentStatus,
  addInvestigationNote,
  resolveIncident,
} from "../services/incidentService.js";

export const listIncidents = async (req, res) => {
  const { status, severity, service } = req.query;
  const incidents = await getIncidents({ status, severity, service });

  res.status(200).json({
    success: true,
    message: "Incidents fetched successfully",
    data: { incidents },
  });
};

export const dashboardStats = async (req, res) => {
  const stats = await getDashboardStats();

  res.status(200).json({
    success: true,
    message: "Dashboard stats fetched successfully",
    data: { stats },
  });
};

export const getIncidentDetail = async (req, res) => {
  const data = await getIncidentById(req.params.id);
  res.status(200).json({
    success: true,
    message: "Incident details fetched",
    data,
  });
};

export const updateIncidentStatus = async (req, res) => {
  const data = await transitionIncidentStatus(
    req.params.id,
    req.validatedBody.status,
    req.user,
  );
  res.status(200).json({
    success: true,
    message: `Incident moved to ${req.validatedBody.status}`,
    data,
  });
};

export const createInvestigationNote = async (req, res) => {
  const data = await addInvestigationNote(
    req.params.id,
    req.validatedBody,
    req.user,
  );
  res.status(201).json({
    success: true,
    message: "Investigation note added",
    data,
  });
};

export const resolveIncidentHandler = async (req, res) => {
  const data = await resolveIncident(
    req.params.id,
    req.validatedBody,
    req.user,
  );
  res.status(200).json({
    success: true,
    message: "Incident resolved successfully",
    data,
  });
};

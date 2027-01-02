import { getIncidents, getDashboardStats } from "../services/incidentService.js";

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
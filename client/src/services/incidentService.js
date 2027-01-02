import api from "./api";

export const incidentService = {
  getAll: (filters = {}) => {
    const params = {};
    if (filters.status) params.status = filters.status;
    if (filters.severity) params.severity = filters.severity;
    if (filters.service) params.service = filters.service;
    return api.get("/incidents", { params });
  },
  getStats: () => api.get("/incidents/stats"),
};
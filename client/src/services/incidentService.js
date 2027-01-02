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
  getById: (id) => api.get(`/incidents/${id}`),
  updateStatus: (id, status) => api.patch(`/incidents/${id}/status`, { status }),
  addNote: (id, payload) => api.post(`/incidents/${id}/notes`, payload),
  resolve: (id, payload) => api.post(`/incidents/${id}/resolve`, payload),
};
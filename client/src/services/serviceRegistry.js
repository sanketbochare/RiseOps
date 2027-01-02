import api from "./api";

export const serviceRegistry = {
  getAll: () => api.get("/services"),
  create: (payload) => api.post("/services", payload),
  update: (id, payload) => api.patch(`/services/${id}`, payload),
  getEngineers: () => api.get("/auth/users"),
};
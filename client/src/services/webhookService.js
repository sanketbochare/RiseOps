import api from "./api";

export const webhookService = {
  sendAlert: (payload) => api.post("/webhooks/alerts", payload),
};
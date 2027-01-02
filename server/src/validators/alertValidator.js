import { z } from "zod";

export const incomingAlertSchema = z.object({
  serviceName: z.string().trim().min(1, "serviceName is required"),
  title: z.string().trim().min(3, "title must be at least 3 characters"),
  description: z
    .string()
    .trim()
    .min(5, "description must be at least 5 characters"),
  severity: z.enum(["Low", "Medium", "High", "Critical"]),
  source: z.string().trim().default("Simulated-Monitor"),
  fingerprint: z.string().trim().optional(),
});

import { z } from "zod";

export const updateStatusSchema = z.object({
  status: z.enum(["Acknowledged", "Investigating"]),
});

export const addNoteSchema = z.object({
  category: z.enum(["Symptom", "Cause", "Action", "Next Step", "General"]).default("General"),
  note: z.string().trim().min(3, "Investigation note must be at least 3 characters"),
});

export const resolveIncidentSchema = z.object({
  rootCause: z.string().trim().min(5, "Root cause is required (min 5 chars)"),
  actionsTaken: z.string().trim().min(5, "Actions taken is required (min 5 chars)"),
  resolutionSummary: z.string().trim().min(5, "Resolution summary is required (min 5 chars)"),
});
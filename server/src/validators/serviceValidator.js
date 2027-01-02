import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid engineer ID");

export const createServiceSchema = z
  .object({
    name: z.string().trim().min(2, "Service name must be at least 2 characters"),
    description: z.string().trim().max(300).optional().default(""),
    primaryEngineer: objectId,
    backupEngineer: objectId.optional().or(z.literal("")),
  })
  .refine(
    (data) => !data.backupEngineer || data.primaryEngineer !== data.backupEngineer,
    { message: "Backup engineer must be different from primary engineer", path: ["backupEngineer"] }
  );

export const updateServiceSchema = z
  .object({
    description: z.string().trim().max(300).optional(),
    primaryEngineer: objectId.optional(),
    backupEngineer: objectId.optional().or(z.literal("")),
    status: z.enum(["Healthy", "Degraded", "Down"]).optional(),
  })
  .refine(
    (data) =>
      !data.primaryEngineer ||
      !data.backupEngineer ||
      data.primaryEngineer !== data.backupEngineer,
    { message: "Backup engineer must be different from primary engineer", path: ["backupEngineer"] }
  );
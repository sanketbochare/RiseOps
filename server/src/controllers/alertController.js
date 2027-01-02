import { ingestAlert } from "../services/alertService.js";

export const receiveWebhookAlert = async (req, res) => {
  const result = await ingestAlert(req.validatedBody);

  const statusCode = result.deduplicated ? 200 : 201;
  const message = result.deduplicated
    ? `Duplicate alert merged into ${result.incident.incidentNumber} (occurrence #${result.incident.occurrenceCount})`
    : `Incident ${result.incident.incidentNumber} created and assigned to ${result.incident.assignedEngineer.name}`;

  res.status(statusCode).json({
    success: true,
    message,
    data: result,
  });
};

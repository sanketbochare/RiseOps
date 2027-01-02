import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import validate from "../middleware/validate.js";
import {
  updateStatusSchema,
  addNoteSchema,
  resolveIncidentSchema,
} from "../validators/incidentValidator.js";
import {
  listIncidents,
  dashboardStats,
  getIncidentDetail,
  updateIncidentStatus,
  createInvestigationNote,
  resolveIncidentHandler,
} from "../controllers/incidentController.js";

const router = Router();
router.use(authMiddleware);

router.get("/stats", dashboardStats);
router.get("/", listIncidents);
router.get("/:id", getIncidentDetail);
router.patch("/:id/status", validate(updateStatusSchema, "body"), updateIncidentStatus);
router.post("/:id/notes", validate(addNoteSchema, "body"), createInvestigationNote);
router.post("/:id/resolve", validate(resolveIncidentSchema, "body"), resolveIncidentHandler);

export default router;
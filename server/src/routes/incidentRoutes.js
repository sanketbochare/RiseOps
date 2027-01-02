import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { listIncidents, dashboardStats } from "../controllers/incidentController.js";

const router = Router();

router.use(authMiddleware);

// Keep /stats ABOVE /:id when we add detail routes so "stats" isn't treated as an ID
router.get("/stats", dashboardStats);
router.get("/", listIncidents);

export default router;
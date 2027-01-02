import { Router } from "express";
import validate from "../middleware/validate.js";
import { incomingAlertSchema } from "../validators/alertValidator.js";
import { receiveWebhookAlert } from "../controllers/alertController.js";

const router = Router();

router.post(
  "/alerts",
  validate(incomingAlertSchema, "body"),
  receiveWebhookAlert,
);

export default router;

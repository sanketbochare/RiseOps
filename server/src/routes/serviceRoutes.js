import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import validate from "../middleware/validate.js";
import { createServiceSchema, updateServiceSchema } from "../validators/serviceValidator.js";
import { listServices, addService, editService } from "../controllers/serviceController.js";

const router = Router();
router.use(authMiddleware);

router.get("/", listServices);
router.post("/", validate(createServiceSchema, "body"), addService);
router.patch("/:id", validate(updateServiceSchema, "body"), editService);

export default router;
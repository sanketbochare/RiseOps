import { Router } from "express";
import rateLimit from "express-rate-limit";
import validate from "../middleware/validate.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { registerSchema, loginSchema } from "../validators/authValidator.js";
import { register, login, getMe } from "../controllers/authController.js";

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30,
  message: { success: false, message: "Too many auth attempts, try again later" },
});

router.post("/register", authLimiter, validate(registerSchema, "body"), register);
router.post("/login", authLimiter, validate(loginSchema, "body"), login);
router.get("/me", authMiddleware, getMe);

export default router;
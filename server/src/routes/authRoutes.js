import { Router } from "express";
import rateLimit from "express-rate-limit";
import validate from "../middleware/validate.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { registerSchema, loginSchema } from "../validators/authValidator.js";
import { register, login, getMe, listUsers } from "../controllers/authController.js";

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { success: false, message: "Too many auth attempts, try again later" },
});

router.post("/register", authLimiter, validate(registerSchema, "body"), register);
router.post("/login", authLimiter, validate(loginSchema, "body"), login);
router.get("/me", authMiddleware, getMe);
router.get("/users", authMiddleware, listUsers);

export default router;
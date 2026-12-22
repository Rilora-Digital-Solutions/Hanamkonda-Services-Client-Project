import express from "express";
import { rateLimit } from "express-rate-limit";
import { login, logout, me, updateProfile } from "../controllers/authController.js";
import { requireAdmin } from "../middleware/auth.js";

const router = express.Router();
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { error: "Too many login attempts. Please try again later." },
});

router.post("/login", loginLimiter, login);
router.get("/me", requireAdmin, me);
router.patch("/profile", requireAdmin, updateProfile);
router.post("/logout", requireAdmin, logout);

export default router;

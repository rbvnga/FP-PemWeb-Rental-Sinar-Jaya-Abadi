
import { Router } from "express";
import { login, getMe } from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { register } from "../controllers/register.controller.js";

const router = Router();
router.post("/register", register);
router.post("/login", login);
router.get("/me", authenticate, getMe);

export default router;

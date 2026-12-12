import { Router } from "express";
import { getRingkasan } from "../controllers/dashboard.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = Router();

// Dashboard hanya untuk ADMIN
router.use(authenticate, authorize("ADMIN"));

router.get("/ringkasan", getRingkasan);

export default router;
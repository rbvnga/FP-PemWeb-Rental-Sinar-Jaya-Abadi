
import { Router } from "express";
import {
  getAllKendaraan,
  getKendaraanById,
  createKendaraan,
  updateKendaraan,
  deleteKendaraan,
} from "../controllers/kendaraan.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = Router();

router.use(authenticate);

// GET: semua pengguna yang sudah login
router.get("/", getAllKendaraan);
router.get("/:id", getKendaraanById);

// POST, PUT, DELETE: hanya ADMIN
router.post("/", authorize("ADMIN"), createKendaraan);
router.put("/:id", authorize("ADMIN"), updateKendaraan);
router.delete("/:id", authorize("ADMIN"), deleteKendaraan);

export default router;

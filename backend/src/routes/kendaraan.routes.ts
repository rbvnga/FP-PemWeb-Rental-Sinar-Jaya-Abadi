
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

// Semua endpoint kendaraan hanya bisa diakses ADMIN
router.use(authenticate, authorize("ADMIN"));

router.get("/", getAllKendaraan);
router.get("/:id", getKendaraanById);
router.post("/", createKendaraan);
router.put("/:id", updateKendaraan);
router.delete("/:id", deleteKendaraan);

export default router;

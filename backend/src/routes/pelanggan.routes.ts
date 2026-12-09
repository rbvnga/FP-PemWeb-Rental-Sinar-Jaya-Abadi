
import { Router } from "express";
import {
  getAllPelanggan,
  getPelangganById,
  createPelanggan,
  updatePelanggan,
  deletePelanggan,
} from "../controllers/pelanggan.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/", getAllPelanggan);
router.get("/:id", getPelangganById);
router.post("/", createPelanggan);
router.put("/:id", updatePelanggan);
router.delete("/:id", deletePelanggan);

export default router;

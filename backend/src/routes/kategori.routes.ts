
import { Router } from "express";
import {
  getAllKategori,
  getKategoriById,
  createKategori,
  updateKategori,
  deleteKategori,
} from "../controllers/kategori.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = Router();

router.use(authenticate);

// GET: semua pengguna yang sudah login
router.get("/", getAllKategori);
router.get("/:id", getKategoriById);

// POST, PUT, DELETE: hanya ADMIN
router.post("/", authorize("ADMIN"), createKategori);
router.put("/:id", authorize("ADMIN"), updateKategori);
router.delete("/:id", authorize("ADMIN"), deleteKategori);

export default router;

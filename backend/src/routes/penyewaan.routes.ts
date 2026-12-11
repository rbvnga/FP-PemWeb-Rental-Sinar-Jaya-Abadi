import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

import {
  getAllPenyewaan,
  getPenyewaanById,
  createPenyewaan,
  updatePenyewaan,
  deletePenyewaan,
  setujuiPenyewaan,
  tolakPenyewaan,
  serahTerimaPenyewaan,
  kembalikanPenyewaan,
  batalPenyewaan,
} from "../controllers/penyewaan.controller.js";

const router = Router();

router.use(authenticate);

router.get("/", getAllPenyewaan);
router.get("/:id", getPenyewaanById);

router.post("/", createPenyewaan);
router.put("/:id", updatePenyewaan);
router.delete("/:id", authorize("ADMIN"), deletePenyewaan);

router.patch("/:id/setujui", authorize("ADMIN"), setujuiPenyewaan);
router.patch("/:id/tolak", authorize("ADMIN"), tolakPenyewaan);
router.patch("/:id/serah-terima", authorize("ADMIN"), serahTerimaPenyewaan);
router.patch("/:id/kembalikan", authorize("ADMIN"), kembalikanPenyewaan);

router.patch("/:id/batal", batalPenyewaan);

export default router;
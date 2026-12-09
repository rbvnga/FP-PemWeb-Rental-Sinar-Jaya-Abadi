
import { Router } from "express";
import {
  getOpsiKategori,
  getOpsiKendaraan,
  getOpsiPelanggan,
} from "../controllers/opsi.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/kategori", getOpsiKategori);
router.get("/kendaraan", getOpsiKendaraan);
router.get("/pelanggan", getOpsiPelanggan);

export default router;

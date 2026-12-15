import { Router } from "express";
import { getKendaraanPublik } from "../controllers/publik.controller.js";

const router = Router();

// Sengaja TANPA authenticate: katalog ini boleh dilihat pengunjung.
router.get("/kendaraan", getKendaraanPublik);

export default router;
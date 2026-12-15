import express from "express";
import cors from "cors";
import path from "node:path";
import authRoutes from "./routes/auth.routes.js";
import kategoriRoutes from "./routes/kategori.routes.js";
import kendaraanRoutes from "./routes/kendaraan.routes.js";
import pelangganRoutes from "./routes/pelanggan.routes.js";
import opsiRoutes from "./routes/opsi.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import penyewaanRoutes from "./routes/penyewaan.routes.js";
import publikRoutes from "./routes/publik.routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();

app.use(cors());
app.use(express.json());

// Layani file upload (tanpa listing direktori, hanya file statis)
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads"), { index: false, dotfiles: "ignore" }));

app.use("/api/auth", authRoutes);
app.use("/api/kategori", kategoriRoutes);
app.use("/api/kendaraan", kendaraanRoutes);
app.use("/api/pelanggan", pelangganRoutes);
app.use("/api/opsi", opsiRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/penyewaan", penyewaanRoutes);
app.use("/api/publik", publikRoutes);

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Rental Sinar Jaya Abadi API is running",
  });
});

app.use(errorHandler);

export default app;
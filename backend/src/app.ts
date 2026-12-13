import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import kategoriRoutes from "./routes/kategori.routes.js";
import kendaraanRoutes from "./routes/kendaraan.routes.js";
import pelangganRoutes from "./routes/pelanggan.routes.js";
import opsiRoutes from "./routes/opsi.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import penyewaanRoutes from "./routes/penyewaan.routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();

app.use(cors({ origin: process.env.FRONTEND_ORIGIN ?? "http://localhost:5173" }));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/kategori", kategoriRoutes);
app.use("/api/kendaraan", kendaraanRoutes);
app.use("/api/pelanggan", pelangganRoutes);
app.use("/api/opsi", opsiRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use("/api/penyewaan", penyewaanRoutes);

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Rental Sinar Jaya Abadi API is running",
  });
});

app.use(errorHandler);

export default app;
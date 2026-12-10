import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import kategoriRoutes from "./routes/kategori.routes.js";
import kendaraanRoutes from "./routes/kendaraan.routes.js";
import pelangganRoutes from "./routes/pelanggan.routes.js";
import opsiRoutes from "./routes/opsi.routes.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/kategori", kategoriRoutes);
app.use("/api/kendaraan", kendaraanRoutes);
app.use("/api/pelanggan", pelangganRoutes);
app.use("/api/opsi", opsiRoutes);

// Health check
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Rental Sinar Jaya Abadi API is running",
  });
});

export default app;
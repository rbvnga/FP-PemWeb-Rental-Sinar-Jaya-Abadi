import type { Request, Response, NextFunction } from "express";
import { getRingkasanDashboard } from "../services/dashboard.service.js";

// GET /api/dashboard/ringkasan
export async function getRingkasan(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await getRingkasanDashboard();

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
}
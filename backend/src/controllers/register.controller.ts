import type { Request, Response, NextFunction } from "express";
import {
  registerSchema,
  toFieldErrors,
} from "../validators/register.validator.js";
import {
  registerPelanggan,
  RegisterConflictError,
} from "../services/register.service.js";

export async function register(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const validation = registerSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Data pendaftaran tidak valid.",
        errors: toFieldErrors(validation.error),
      });
    }

    const { user, pelanggan } = await registerPelanggan(validation.data);

    return res.status(201).json({
      success: true,
      message: "Pendaftaran berhasil. Silakan masuk.",
      data: {
        id: user.id,
        email: user.email,
        role: user.role,
        nama: pelanggan.nama,
      },
    });
  } catch (error) {
    if (error instanceof RegisterConflictError) {
      return res.status(409).json({
        success: false,
        message: error.message,
        errors: error.errors,
      });
    }

    next(error);
  }
}
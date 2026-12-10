
import type { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";
import { generateToken } from "../utils/jwt.js";

export async function login(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email dan password wajib diisi.",
      });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.trim() },
      include: { pelanggan: true },
    });

    if (!user || !user.aktif) {
      return res.status(401).json({
        success: false,
        message: "Email atau password salah.",
      });
    }

    const passwordValid = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!passwordValid) {
      return res.status(401).json({
        success: false,
        message: "Email atau password salah.",
      });
    }

    const token = generateToken(user.id, user.role);

    return res.status(200).json({
      success: true,
      message: "Login berhasil.",
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          nama: user.pelanggan?.nama ?? null,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getMe(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { pelanggan: true },
    });

    if (!user || !user.aktif) {
      return res.status(401).json({
        success: false,
        message: "Akun tidak ditemukan atau sudah dinonaktifkan.",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        role: user.role,
        nama: user.pelanggan?.nama ?? null,
      },
    });
  } catch (error) {
    next(error);
  }
}

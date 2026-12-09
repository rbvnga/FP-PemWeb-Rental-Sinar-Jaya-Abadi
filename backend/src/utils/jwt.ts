
import jwt from "jsonwebtoken";
import type { UserRole } from "../types/express.js";

export function generateToken(userId: number, role: UserRole) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET belum diatur di .env");
  }

  return jwt.sign(
    { userId, role },
    secret as jwt.Secret,
    { expiresIn: "1d" }
  );
}

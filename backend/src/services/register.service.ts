import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";
import type { RegisterInput } from "../validators/register.validator.js";

export class RegisterConflictError extends Error {
  errors: Record<string, string>;

  constructor(errors: Record<string, string>) {
    super("Pendaftaran gagal karena data sudah terdaftar.");
    this.name = "RegisterConflictError";
    this.errors = errors;
  }
}

export async function registerPelanggan(input: RegisterInput) {
  const [emailTerpakai, ktpTerpakai] = await Promise.all([
    prisma.user.findUnique({ where: { email: input.email } }),
    prisma.pelanggan.findUnique({ where: { noKtp: input.noKtp } }),
  ]);

  const errors: Record<string, string> = {};
  if (emailTerpakai) errors.email = "Email sudah terdaftar.";
  if (ktpTerpakai) errors.noKtp = "Nomor KTP sudah terdaftar.";

  if (Object.keys(errors).length > 0) {
    throw new RegisterConflictError(errors);
  }

  const passwordHash = await bcrypt.hash(input.password, 10);

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: input.email,
        passwordHash,
        role: "PELANGGAN",
        aktif: true,
      },
    });

    const pelanggan = await tx.pelanggan.create({
      data: {
        userId: user.id,
        nama: input.nama,
        noHp: input.noHp,
        noKtp: input.noKtp,
      },
    });

    return { user, pelanggan };
  });
}
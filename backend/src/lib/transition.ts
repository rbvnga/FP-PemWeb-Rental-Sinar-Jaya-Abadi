
import { StatusSewa } from "../../generated/prisma/client.js";
import { AppError } from "./AppError.js";

type Status = StatusSewa;

const TRANSISI: Record<Status, Status[]> = {
  DIAJUKAN: [
    StatusSewa.DISETUJUI,
    StatusSewa.DITOLAK,
    StatusSewa.DIBATALKAN,
  ],
  DISETUJUI: [
    StatusSewa.BERJALAN,
    StatusSewa.DIBATALKAN,
  ],
  BERJALAN: [
    StatusSewa.DIKEMBALIKAN,
  ],
  DIKEMBALIKAN: [],
  DITOLAK: [],
  DIBATALKAN: [],
};

export function cekTransisi(
  dari: Status,
  ke: Status
): void {
  if (!TRANSISI[dari].includes(ke)) {
    throw new AppError(
      `Transisi dari ${dari} ke ${ke} tidak diizinkan.`,
      409
    );
  }
}

export function getTransisiDiizinkan(status: Status): Status[] {
  return [...TRANSISI[status]];
}

export function isStatusFinal(status: Status): boolean {
  return TRANSISI[status].length === 0;
}


export type UserRole = "ADMIN" | "PELANGGAN";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        role: UserRole;
      };
    }
  }
}

export {};

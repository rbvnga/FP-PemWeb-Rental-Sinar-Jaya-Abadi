import { z } from "zod";
import { pelangganSchema } from "./pelanggan.validator.js";

export const registerSchema = pelangganSchema.extend({
  email: z.string().trim().email("Format email tidak valid."),
  password: z.string().min(6, "Password minimal 6 karakter."),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export function toFieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};

  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "");
    if (field && !(field in result)) {
      result[field] = issue.message;
    }
  }

  return result;
}
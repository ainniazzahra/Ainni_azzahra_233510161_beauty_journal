import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(1, "Nama lengkap wajib diisi"),
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(8, "Password minimal 8 karakter"),
});

export const loginSchema = z.object({
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const productSchema = z.object({
  productName: z.string().min(1, "Nama produk wajib diisi"),
  brand: z.string().min(1, "Brand wajib diisi"),
  category: z.string().min(1, "Kategori wajib diisi"),
  ingredients: z.string().optional(),
  description: z.string().optional(),
});

export const skincareLogSchema = z.object({
  productId: z.string().min(1, "Produk wajib dipilih"),
  session: z.enum(["MORNING", "EVENING"], {
    required_error: "Sesi wajib dipilih",
  }),
  usageDate: z.string().min(1, "Tanggal pemakaian wajib diisi"),
  notes: z.string().optional(),
});

export const skinConditionSchema = z.object({
  conditionDate: z.string().min(1, "Tanggal kondisi kulit wajib diisi"),
  overallRating: z.enum(["GOOD", "FAIR", "POOR"], {
    required_error: "Rating wajib dipilih",
  }),
  description: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type SkincareLogInput = z.infer<typeof skincareLogSchema>;
export type SkinConditionInput = z.infer<typeof skinConditionSchema>;

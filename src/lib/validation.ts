import { z } from "zod";

export const enrollmentSchema = z.object({
  planSlug: z.string().min(1, "Selecciona un plan"),
  fullName: z.string().min(3, "Ingresa tu nombre completo").max(120),
  email: z.string().email("Ingresa un email valido").max(160),
  phone: z.string().min(8, "Ingresa un telefono valido").max(30),
  rut: z.string().max(20).optional().or(z.literal("")),
  message: z.string().max(500).optional().or(z.literal(""))
});

export type EnrollmentInput = z.infer<typeof enrollmentSchema>;

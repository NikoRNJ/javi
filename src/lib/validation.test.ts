import { describe, expect, it } from "vitest";
import { enrollmentSchema } from "./validation";

describe("enrollment validation", () => {
  it("accepts a complete enrollment payload", () => {
    const result = enrollmentSchema.safeParse({
      planSlug: "progresion",
      fullName: "Camila Soto",
      email: "camila@example.com",
      phone: "+56 9 1234 5678",
      rut: "12.345.678-9",
      message: "Tiene experiencia previa."
    });

    expect(result.success).toBe(true);
  });

  it("rejects invalid contact data", () => {
    const result = enrollmentSchema.safeParse({
      planSlug: "",
      fullName: "Ca",
      email: "correo-invalido",
      phone: "123"
    });

    expect(result.success).toBe(false);
  });
});

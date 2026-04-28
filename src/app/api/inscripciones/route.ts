import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getAppUrl } from "@/lib/app-url";
import { createEnrollmentCheckout } from "@/lib/enrollments";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const checkout = await createEnrollmentCheckout(payload, getAppUrl(request));

    return NextResponse.json(checkout, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          error: error.issues[0]?.message ?? "Datos invalidos."
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "No se pudo crear la inscripcion."
      },
      { status: 500 }
    );
  }
}

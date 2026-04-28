import { NextResponse } from "next/server";
import { getAppUrl } from "@/lib/app-url";
import { completeMockPayment } from "@/lib/enrollments";

export async function POST(request: Request) {
  const formData = await request.formData();
  const paymentId = String(formData.get("paymentId") ?? "");
  const status = String(formData.get("status") ?? "");

  if (!paymentId || (status !== "PAID" && status !== "REJECTED")) {
    return NextResponse.json({ error: "Solicitud invalida." }, { status: 400 });
  }

  const payment = await completeMockPayment(paymentId, status);

  return NextResponse.redirect(
    `${getAppUrl(request)}/inscripcion/resultado?token=${encodeURIComponent(payment.flowToken ?? "")}`,
    303
  );
}

import { NextResponse } from "next/server";
import { syncFlowPayment } from "@/lib/enrollments";

export async function POST(request: Request) {
  const formData = await request.formData();
  const token = String(formData.get("token") ?? "");

  if (!token) {
    return NextResponse.json({ error: "Token requerido." }, { status: 400 });
  }

  await syncFlowPayment(token);

  return NextResponse.json({ ok: true });
}

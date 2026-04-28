import { NextResponse } from "next/server";
import { getAppUrl } from "@/lib/app-url";
import { syncFlowPayment } from "@/lib/enrollments";

export async function POST(request: Request) {
  const formData = await request.formData();
  const token = String(formData.get("token") ?? "");
  const appUrl = getAppUrl(request);

  if (token) {
    await syncFlowPayment(token);
  }

  return NextResponse.redirect(`${appUrl}/inscripcion/resultado?token=${encodeURIComponent(token)}`, 303);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token") ?? "";

  return NextResponse.redirect(`${getAppUrl(request)}/inscripcion/resultado?token=${encodeURIComponent(token)}`, 303);
}

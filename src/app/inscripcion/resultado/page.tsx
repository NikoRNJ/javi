import { AlertCircle, CheckCircle2, Clock3 } from "lucide-react";
import { paymentStatusLabel } from "@/lib/payment-status";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type ResultPageProps = {
  searchParams: Promise<{
    token?: string;
  }>;
};

export default async function ResultPage({ searchParams }: ResultPageProps) {
  const { token } = await searchParams;
  const payment = token
    ? await prisma.payment.findUnique({
        where: { flowToken: token },
        include: {
          enrollment: {
            include: {
              plan: true
            }
          }
        }
      })
    : null;

  const status = payment?.status ?? "UNKNOWN";
  const isPaid = status === "PAID";
  const isPending = status === "PENDING" || status === "CREATED" || status === "UNKNOWN";

  return (
    <main className="result-page">
      <section className="result-panel">
        <div className={`result-icon ${isPaid ? "paid" : isPending ? "pending" : "failed"}`}>
          {isPaid ? <CheckCircle2 aria-hidden="true" /> : isPending ? <Clock3 aria-hidden="true" /> : <AlertCircle aria-hidden="true" />}
        </div>
        <p className="eyebrow">Estado de inscripcion</p>
        <h1>{paymentStatusLabel(status)}</h1>
        {payment ? (
          <div className="result-summary">
            <p>
              <strong>Alumno:</strong> {payment.enrollment.fullName}
            </p>
            <p>
              <strong>Plan:</strong> {payment.enrollment.plan.name}
            </p>
            <p>
              <strong>Orden:</strong> {payment.commerceOrder}
            </p>
          </div>
        ) : (
          <p>No encontramos una orden asociada al token recibido.</p>
        )}
        <a className="button primary" href="/">
          Volver al club
        </a>
      </section>
    </main>
  );
}

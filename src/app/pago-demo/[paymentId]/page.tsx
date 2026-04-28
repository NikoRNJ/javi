import { CreditCard } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type MockPaymentPageProps = {
  params: Promise<{
    paymentId: string;
  }>;
};

export default async function MockPaymentPage({ params }: MockPaymentPageProps) {
  const { paymentId } = await params;
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: {
      enrollment: {
        include: {
          plan: true
        }
      }
    }
  });

  if (!payment) {
    return (
      <main className="result-page">
        <section className="result-panel">
          <h1>Orden no encontrada</h1>
          <a className="button primary" href="/">
            Volver
          </a>
        </section>
      </main>
    );
  }

  return (
    <main className="result-page">
      <section className="result-panel mock-checkout">
        <div className="result-icon pending">
          <CreditCard aria-hidden="true" />
        </div>
        <p className="eyebrow">Checkout demo</p>
        <h1>Pago Flow simulado</h1>
        <div className="result-summary">
          <p>
            <strong>Alumno:</strong> {payment.enrollment.fullName}
          </p>
          <p>
            <strong>Plan:</strong> {payment.enrollment.plan.name}
          </p>
          <p>
            <strong>Total:</strong> {formatCurrency(payment.amount, payment.currency)}
          </p>
        </div>
        <div className="mock-actions">
          <form action="/api/payments/mock/complete" method="post">
            <input type="hidden" name="paymentId" value={payment.id} />
            <input type="hidden" name="status" value="PAID" />
            <button className="button primary" type="submit">
              Aprobar pago
            </button>
          </form>
          <form action="/api/payments/mock/complete" method="post">
            <input type="hidden" name="paymentId" value={payment.id} />
            <input type="hidden" name="status" value="REJECTED" />
            <button className="button secondary" type="submit">
              Rechazar
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

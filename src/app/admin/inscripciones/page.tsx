import { paymentStatusLabel } from "@/lib/payment-status";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminEnrollmentsPage() {
  const enrollments = await prisma.enrollment.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      plan: true,
      payments: {
        orderBy: { createdAt: "desc" },
        take: 1
      }
    }
  });

  return (
    <main className="admin-page">
      <section className="admin-heading">
        <p className="eyebrow">Administracion</p>
        <h1>Inscripciones recientes</h1>
        <a className="button secondary" href="/">
          Volver al sitio
        </a>
      </section>

      <section className="admin-table" aria-label="Inscripciones recientes">
        <div className="table-row table-head">
          <span>Alumno</span>
          <span>Plan</span>
          <span>Contacto</span>
          <span>Pago</span>
        </div>
        {enrollments.map((enrollment) => {
          const payment = enrollment.payments[0];

          return (
            <div className="table-row" key={enrollment.id}>
              <span>
                <strong>{enrollment.fullName}</strong>
                <small>{enrollment.status}</small>
              </span>
              <span>{enrollment.plan.name}</span>
              <span>
                {enrollment.email}
                <small>{enrollment.phone}</small>
              </span>
              <span>{payment ? paymentStatusLabel(payment.status) : "Sin orden"}</span>
            </div>
          );
        })}
      </section>
    </main>
  );
}

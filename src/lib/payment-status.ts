import type { EnrollmentStatus, PaymentStatus } from "@/generated/prisma/enums";

export function mapFlowStatus(status: number | null | undefined): PaymentStatus {
  switch (status) {
    case 1:
      return "PENDING";
    case 2:
      return "PAID";
    case 3:
      return "REJECTED";
    case 4:
      return "CANCELLED";
    default:
      return "UNKNOWN";
  }
}

export function enrollmentStatusFromPayment(status: PaymentStatus): EnrollmentStatus {
  if (status === "PAID") {
    return "ACTIVE";
  }

  if (status === "CANCELLED" || status === "REJECTED" || status === "EXPIRED") {
    return "CANCELLED";
  }

  return "PENDING_PAYMENT";
}

export function paymentStatusLabel(status: PaymentStatus) {
  const labels: Record<PaymentStatus, string> = {
    CREATED: "Orden creada",
    PENDING: "Pago pendiente",
    PAID: "Inscripcion activa",
    REJECTED: "Pago rechazado",
    CANCELLED: "Pago anulado",
    EXPIRED: "Pago expirado",
    UNKNOWN: "Estado por confirmar"
  };

  return labels[status];
}

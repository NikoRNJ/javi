import { randomUUID } from "node:crypto";
import { Prisma } from "@/generated/prisma/client";
import type { PaymentStatus } from "@/generated/prisma/enums";
import { enrollmentStatusFromPayment, mapFlowStatus } from "./payment-status";
import { createFlowClient, isFlowMockMode, type FlowPaymentStatusResponse } from "./flow";
import { ensureDefaultPlans } from "./plans";
import { prisma } from "./prisma";
import { enrollmentSchema, type EnrollmentInput } from "./validation";

export type CheckoutResult = {
  enrollmentId: string;
  paymentId: string;
  redirectUrl: string;
  mode: "flow" | "mock";
};

export async function createEnrollmentCheckout(input: EnrollmentInput, appUrl: string): Promise<CheckoutResult> {
  const data = enrollmentSchema.parse(input);

  await ensureDefaultPlans();

  const plan = await prisma.plan.findFirst({
    where: {
      slug: data.planSlug,
      active: true
    }
  });

  if (!plan) {
    throw new Error("El plan seleccionado no esta disponible.");
  }

  const commerceOrder = `GYM-${Date.now()}-${randomUUID().slice(0, 8).toUpperCase()}`;
  const enrollment = await prisma.enrollment.create({
    data: {
      planId: plan.id,
      fullName: data.fullName.trim(),
      email: data.email.trim().toLowerCase(),
      phone: data.phone.trim(),
      rut: data.rut?.trim() || null,
      message: data.message?.trim() || null
    }
  });

  const payment = await prisma.payment.create({
    data: {
      enrollmentId: enrollment.id,
      commerceOrder,
      amount: plan.price,
      currency: plan.currency,
      status: "CREATED"
    }
  });

  if (isFlowMockMode()) {
    const mockToken = `mock_${payment.id}`;
    const redirectUrl = `${appUrl}/pago-demo/${payment.id}`;

    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: "PENDING",
        flowToken: mockToken,
        paymentUrl: redirectUrl,
        flowStatus: 1
      }
    });

    return {
      enrollmentId: enrollment.id,
      paymentId: payment.id,
      redirectUrl,
      mode: "mock"
    };
  }

  const flow = createFlowClient();
  const flowPayment = await flow.createPayment({
    commerceOrder,
    subject: `Inscripcion ${plan.name} - Club Gimnasia Andina`,
    currency: plan.currency,
    amount: plan.price,
    email: enrollment.email,
    paymentMethod: 9,
    urlConfirmation: `${appUrl}/api/payments/flow/confirmation`,
    urlReturn: `${appUrl}/api/payments/flow/return`,
    optional: JSON.stringify({
      enrollmentId: enrollment.id,
      paymentId: payment.id,
      plan: plan.slug
    })
  });

  await prisma.payment.update({
    where: { id: payment.id },
    data: {
      status: "PENDING",
      flowToken: flowPayment.token,
      flowOrder: flowPayment.flowOrder,
      paymentUrl: flowPayment.redirectUrl
    }
  });

  return {
    enrollmentId: enrollment.id,
    paymentId: payment.id,
    redirectUrl: flowPayment.redirectUrl,
    mode: "flow"
  };
}

export async function syncFlowPayment(token: string) {
  const flow = createFlowClient();
  const flowStatus = await flow.getPaymentStatus(token);

  return updatePaymentFromFlowStatus(token, flowStatus);
}

export async function updatePaymentFromFlowStatus(token: string, flowStatus: FlowPaymentStatusResponse) {
  const payment = await prisma.payment.findFirst({
    where: {
      OR: [{ flowToken: token }, { commerceOrder: flowStatus.commerceOrder }]
    }
  });

  if (!payment) {
    return null;
  }

  const status = mapFlowStatus(flowStatus.status);
  const updatedPayment = await prisma.payment.update({
    where: { id: payment.id },
    data: {
      status,
      flowToken: token,
      flowOrder: flowStatus.flowOrder,
      flowStatus: flowStatus.status,
      flowResponse: flowStatus as Prisma.InputJsonValue
    }
  });

  await prisma.enrollment.update({
    where: { id: payment.enrollmentId },
    data: {
      status: enrollmentStatusFromPayment(status)
    }
  });

  return updatedPayment;
}

export async function completeMockPayment(paymentId: string, status: Extract<PaymentStatus, "PAID" | "REJECTED">) {
  const flowStatus = status === "PAID" ? 2 : 3;
  const payment = await prisma.payment.update({
    where: { id: paymentId },
    data: {
      status,
      flowStatus,
      flowResponse: {
        source: "mock",
        status: flowStatus,
        completedAt: new Date().toISOString()
      }
    }
  });

  await prisma.enrollment.update({
    where: { id: payment.enrollmentId },
    data: {
      status: enrollmentStatusFromPayment(status)
    }
  });

  return payment;
}

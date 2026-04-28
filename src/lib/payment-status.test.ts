import { describe, expect, it } from "vitest";
import { enrollmentStatusFromPayment, mapFlowStatus } from "./payment-status";

describe("Flow payment status mapping", () => {
  it("maps documented Flow statuses to local payment states", () => {
    expect(mapFlowStatus(1)).toBe("PENDING");
    expect(mapFlowStatus(2)).toBe("PAID");
    expect(mapFlowStatus(3)).toBe("REJECTED");
    expect(mapFlowStatus(4)).toBe("CANCELLED");
    expect(mapFlowStatus(99)).toBe("UNKNOWN");
  });

  it("activates enrollments only after paid payments", () => {
    expect(enrollmentStatusFromPayment("PAID")).toBe("ACTIVE");
    expect(enrollmentStatusFromPayment("PENDING")).toBe("PENDING_PAYMENT");
    expect(enrollmentStatusFromPayment("REJECTED")).toBe("CANCELLED");
  });
});

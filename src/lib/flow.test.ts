import { describe, expect, it, vi } from "vitest";
import { FlowClient, appendFlowSignature, signFlowParams } from "./flow";

describe("Flow signing", () => {
  it("sorts params alphabetically and signs with HMAC-SHA256", () => {
    const params = {
      apiKey: "XXXX-XXXX-XXXX",
      currency: "CLP",
      amount: 5000
    };

    expect(signFlowParams(params, "my secret")).toBe(
      "dc3f67215dc89404aedc1deed0be7c2b49d810ca1a6e3feab3b799d77c4a9950"
    );
  });

  it("does not include the signature itself when re-signing", () => {
    const signed = appendFlowSignature({ apiKey: "key", token: "token", s: "old" }, "secret");

    expect(signed.s).toBe(signFlowParams({ apiKey: "key", token: "token" }, "secret"));
  });
});

describe("FlowClient", () => {
  it("creates a payment using form urlencoded params and returns a redirect URL", async () => {
    const fetcher = vi.fn(async () => {
      return new Response(JSON.stringify({ url: "https://sandbox.flow.cl/pay", token: "abc", flowOrder: 123 }), {
        status: 200,
        headers: { "content-type": "application/json" }
      });
    });
    const client = new FlowClient(
      {
        apiKey: "api-key",
        secretKey: "secret",
        baseUrl: "https://sandbox.flow.cl/api"
      },
      fetcher as unknown as typeof fetch
    );

    const response = await client.createPayment({
      commerceOrder: "order-1",
      subject: "Plan Progresion",
      currency: "CLP",
      amount: 42000,
      email: "cliente@example.com",
      urlConfirmation: "https://club.test/api/payments/flow/confirmation",
      urlReturn: "https://club.test/api/payments/flow/return"
    });

    const [url, init] = fetcher.mock.calls[0];
    const body = init?.body as URLSearchParams;

    expect(url).toBe("https://sandbox.flow.cl/api/payment/create");
    expect(init?.method).toBe("POST");
    expect(body.get("apiKey")).toBe("api-key");
    expect(body.get("commerceOrder")).toBe("order-1");
    expect(body.get("s")).toBeTruthy();
    expect(response.redirectUrl).toBe("https://sandbox.flow.cl/pay?token=abc");
  });
});

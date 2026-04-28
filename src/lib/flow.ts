import { createHmac } from "node:crypto";

type FlowParamValue = string | number | boolean | null | undefined;
type FlowParams = Record<string, FlowParamValue>;

export type FlowConfig = {
  apiKey: string;
  secretKey: string;
  baseUrl: string;
};

export type FlowCreatePaymentInput = {
  commerceOrder: string;
  subject: string;
  currency: string;
  amount: number;
  email: string;
  urlConfirmation: string;
  urlReturn: string;
  optional?: string;
  paymentMethod?: number;
};

export type FlowCreatePaymentResponse = {
  url: string;
  token: string;
  flowOrder: number;
  redirectUrl: string;
};

export type FlowPaymentStatusResponse = {
  flowOrder: number;
  commerceOrder: string;
  requestDate?: string;
  status: number;
  subject: string;
  currency: string;
  amount: number;
  payer: string;
  optional?: unknown;
  pending_info?: unknown;
  paymentData?: unknown;
  merchantId?: string | null;
};

export class FlowApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly payload: unknown
  ) {
    super(message);
    this.name = "FlowApiError";
  }
}

export function getFlowBaseUrl(env = process.env.FLOW_ENV) {
  return env === "production" ? "https://www.flow.cl/api" : "https://sandbox.flow.cl/api";
}

export function signFlowParams(params: FlowParams, secretKey: string) {
  const toSign = Object.keys(params)
    .filter((key) => key !== "s" && params[key] !== undefined && params[key] !== null)
    .sort()
    .map((key) => `${key}${params[key]}`)
    .join("");

  return createHmac("sha256", secretKey).update(toSign).digest("hex");
}

export function appendFlowSignature(params: FlowParams, secretKey: string) {
  return {
    ...params,
    s: signFlowParams(params, secretKey)
  };
}

export class FlowClient {
  constructor(
    private readonly config: FlowConfig,
    private readonly fetcher: typeof fetch = fetch
  ) {}

  async createPayment(input: FlowCreatePaymentInput): Promise<FlowCreatePaymentResponse> {
    const response = await this.post<Omit<FlowCreatePaymentResponse, "redirectUrl">>("/payment/create", {
      apiKey: this.config.apiKey,
      commerceOrder: input.commerceOrder,
      subject: input.subject,
      currency: input.currency,
      amount: input.amount,
      email: input.email,
      paymentMethod: input.paymentMethod ?? 9,
      urlConfirmation: input.urlConfirmation,
      urlReturn: input.urlReturn,
      optional: input.optional
    });

    return {
      ...response,
      redirectUrl: `${response.url}?token=${response.token}`
    };
  }

  async getPaymentStatus(token: string): Promise<FlowPaymentStatusResponse> {
    return this.get<FlowPaymentStatusResponse>("/payment/getStatus", {
      apiKey: this.config.apiKey,
      token
    });
  }

  private async post<T>(path: string, params: FlowParams): Promise<T> {
    const signed = appendFlowSignature(params, this.config.secretKey);
    const body = new URLSearchParams();
    for (const [key, value] of Object.entries(signed)) {
      if (value !== undefined && value !== null) {
        body.set(key, String(value));
      }
    }

    const response = await this.fetcher(`${this.config.baseUrl}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body
    });

    return parseFlowResponse<T>(response);
  }

  private async get<T>(path: string, params: FlowParams): Promise<T> {
    const signed = appendFlowSignature(params, this.config.secretKey);
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(signed)) {
      if (value !== undefined && value !== null) {
        query.set(key, String(value));
      }
    }

    const response = await this.fetcher(`${this.config.baseUrl}${path}?${query.toString()}`, {
      method: "GET"
    });

    return parseFlowResponse<T>(response);
  }
}

async function parseFlowResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json") ? await response.json() : await response.text();

  if (!response.ok) {
    throw new FlowApiError("Flow rechazo la solicitud", response.status, payload);
  }

  return payload as T;
}

export function createFlowClient() {
  const apiKey = process.env.FLOW_API_KEY;
  const secretKey = process.env.FLOW_SECRET_KEY;

  if (!apiKey || !secretKey) {
    throw new Error("Faltan FLOW_API_KEY y FLOW_SECRET_KEY para usar Flow real.");
  }

  return new FlowClient({
    apiKey,
    secretKey,
    baseUrl: getFlowBaseUrl()
  });
}

export function isFlowMockMode() {
  return process.env.FLOW_MOCK_MODE !== "false" || !process.env.FLOW_API_KEY || !process.env.FLOW_SECRET_KEY;
}

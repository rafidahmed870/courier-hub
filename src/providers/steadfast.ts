import type {
  SteadfastConfig,
  SteadfastCreateOrderRequest,
  SteadfastCreateOrderResponse,
  SteadfastCreateBulkOrderRequest,
  SteadfastCreateBulkOrderResponse,
  SteadfastStatusCheckResponse,
  SteadfastTrackingsResponse,
  SteadfastGetBalanceResponse,
  SteadfastFraudCheckResponse,
  SteadfastWebhookPayload,
} from "../types/steadfast.types.js";
import {
  getHeader,
  parseWebhookBody,
  requireWebhookSecret,
  type WebhookHeaders,
} from "../utils/webhook.js";

class Steadfast {
  private apiKey: string;
  private secretKey: string;
  private baseUrl: string = "https://portal.packzy.com/api/v1";
  private webhookSecret?: string;

  constructor({
    api_key,
    secret_key,
    base_url,
    webhook_secret,
  }: SteadfastConfig) {
    this.apiKey = api_key;
    this.secretKey = secret_key;
    this.webhookSecret = webhook_secret;

    if (base_url) {
      this.baseUrl = base_url.replace(/\/+$/, "");
    }
  }

  private headers(): Record<string, string> {
    return {
      "Api-Key": this.apiKey,
      "Secret-Key": this.secretKey,
      "Content-Type": "application/json",
    };
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: { ...this.headers(), ...init.headers },
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Steadfast API error ${res.status}: ${body}`);
    }

    return res.json() as Promise<T>;
  }

  async createOrder(
    data: SteadfastCreateOrderRequest,
  ): Promise<SteadfastCreateOrderResponse> {
    return this.request<SteadfastCreateOrderResponse>("/create_order", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async createBulkOrders(
    data: SteadfastCreateBulkOrderRequest,
  ): Promise<SteadfastCreateBulkOrderResponse> {
    return this.request<SteadfastCreateBulkOrderResponse>(
      "/create_order/bulk-order",
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    );
  }

  async statusByConsignmentId(
    consignmentId: number,
  ): Promise<SteadfastStatusCheckResponse> {
    return this.request<SteadfastStatusCheckResponse>(
      `/status_by_cid/${consignmentId}`,
      {
        method: "GET",
      },
    );
  }

  async statusByInvoice(
    invoice: string,
  ): Promise<SteadfastStatusCheckResponse> {
    return this.request<SteadfastStatusCheckResponse>(
      `/status_by_invoice/${invoice}`,
      {
        method: "GET",
      },
    );
  }

  async statusByTrackingCode(
    trackingCode: string,
  ): Promise<SteadfastStatusCheckResponse> {
    return this.request<SteadfastStatusCheckResponse>(
      `/status_by_trackingcode/${trackingCode}`,
      {
        method: "GET",
      },
    );
  }

  async trackingsByInvoice(
    invoice: string,
  ): Promise<SteadfastTrackingsResponse> {
    return this.request<SteadfastTrackingsResponse>(
      `/trackings_by_invoice/${invoice}`,
      {
        method: "GET",
      },
    );
  }

  async getBalance(): Promise<SteadfastGetBalanceResponse> {
    return this.request<SteadfastGetBalanceResponse>("/get_balance", {
      method: "GET",
    });
  }

  async fraudCheck(phone: string): Promise<SteadfastFraudCheckResponse> {
    return this.request<SteadfastFraudCheckResponse>(
      `/fraud_check/score/${phone}`,
      {
        method: "GET",
      },
    );
  }

  update(
    body: string | object,
    headers: WebhookHeaders,
  ): SteadfastWebhookPayload {
    const secret = requireWebhookSecret(this.webhookSecret, "Steadfast");

    const authHeader = getHeader(headers, "Authorization");
    if (!authHeader) {
      throw new Error(
        "Steadfast webhook verification failed: missing Authorization header",
      );
    }

    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (token !== secret) {
      throw new Error(
        "Steadfast webhook verification failed: invalid API secret",
      );
    }

    const payload = parseWebhookBody(body);

    const notificationType = payload.notification_type;
    if (!notificationType) {
      throw new Error(
        "Invalid webhook payload: missing notification_type field",
      );
    }

    if (
      notificationType !== "delivery_status" &&
      notificationType !== "tracking_update"
    ) {
      throw new Error(
        `Invalid webhook payload: unknown notification type: ${String(notificationType)}`,
      );
    }

    return payload as unknown as SteadfastWebhookPayload;
  }
}

export default Steadfast;

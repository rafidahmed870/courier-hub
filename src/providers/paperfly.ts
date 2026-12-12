import type {
  PaperflyConfig,
  PaperflyCreateOrder,
  PaperflyOrderResponse,
  PaperflyTrackingResponse,
  PaperflyCancelResponse,
  PaperflyWebhookPayload,
} from "../types/paperfly.types.js";
import {
  assertSecretMatch,
  getHeader,
  parseWebhookBody,
  requireWebhookSecret,
  requireField,
  type WebhookHeaders,
} from "../utils/webhook.js";

class Paperfly {
  private username: string;
  private password: string;
  private apiKey: string;
  private baseUrl: string;
  private webhookSecret?: string;

  constructor(config: PaperflyConfig) {
    this.username = config.username;
    this.password = config.password;
    this.apiKey = config.apiKey;
    this.webhookSecret = config.webhook_secret;
    this.baseUrl =
      config.base_url?.replace(/\/+$/, "") ?? "https://api.paperfly.com.bd";
  }

  private headers(): Record<string, string> {
    const auth = btoa(`${this.username}:${this.password}`);
    return {
      "Content-Type": "application/json",
      Authorization: `Basic ${auth}`,
      paperflykey: this.apiKey,
    };
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: { ...this.headers(), ...init.headers },
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Paperfly API error ${res.status}: ${body}`);
    }

    return res.json() as Promise<T>;
  }

  async createOrder(data: PaperflyCreateOrder): Promise<PaperflyOrderResponse> {
    return this.request<PaperflyOrderResponse>(
      "/merchant/api/service/new_order_v2.php",
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    );
  }

  async trackOrder(referenceNumber: string): Promise<PaperflyTrackingResponse> {
    return this.request<PaperflyTrackingResponse>("/API-Order-Tracking", {
      method: "POST",
      body: JSON.stringify({ ReferenceNumber: referenceNumber }),
    });
  }

  async cancelOrder(orderId: string): Promise<PaperflyCancelResponse> {
    return this.request<PaperflyCancelResponse>("/api/v1/cancel-order", {
      method: "POST",
      body: JSON.stringify({ order_id: orderId }),
    });
  }

  update(
    body: string | object,
    headers: WebhookHeaders,
  ): PaperflyWebhookPayload {
    const secret = requireWebhookSecret(this.webhookSecret, "Paperfly");

    assertSecretMatch(
      "Paperfly",
      "X-Paperfly-Webhook-Secret",
      getHeader(headers, "X-Paperfly-Webhook-Secret"),
      secret,
    );

    const payload = parseWebhookBody(body);

    requireField(payload, "event");
    requireField(payload, "data");

    return payload as unknown as PaperflyWebhookPayload;
  }
}

export default Paperfly;

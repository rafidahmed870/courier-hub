import type {
  ECourierConfig,
  ECourierCreateOrder,
  ECourierOrderResponse,
  ECourierTrackingResponse,
  ECourierCancelResponse,
  ECourierPackage,
  ECourierFraudCheckResponse,
  ECourierCity,
  ECourierThana,
  ECourierBranch,
  ECourierPaymentStatus,
} from "../types/e-courier.types.js";

const JSON_HEADERS = { "Content-Type": "application/json" };

class ECourier {
  private apiKey: string;
  private apiSecret: string;
  private userId: string;
  private baseUrl: string;

  constructor(config: ECourierConfig) {
    this.apiKey = config.apiKey;
    this.apiSecret = config.apiSecret;
    this.userId = config.userId;
    this.baseUrl =
      config.base_url?.replace(/\/+$/, "") ??
      "https://backoffice.ecourier.com.bd/api";
  }

  private headers(): Record<string, string> {
    return {
      "Content-Type": "application/json",
      "API-KEY": this.apiKey,
      "API-SECRET": this.apiSecret,
      "USER-ID": this.userId,
    };
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: { ...this.headers(), ...init.headers },
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`eCourier API error ${res.status}: ${body}`);
    }

    return res.json() as Promise<T>;
  }

  async createOrder(data: ECourierCreateOrder): Promise<ECourierOrderResponse> {
    return this.request<ECourierOrderResponse>("/order-place", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify(data),
    });
  }

  async trackOrder(
    productId?: string,
    ecr?: string,
  ): Promise<ECourierTrackingResponse> {
    const body: Record<string, string> = {};
    if (productId) body.product_id = productId;
    if (ecr) body.ecr = ecr;

    return this.request<ECourierTrackingResponse>("/track", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify(body),
    });
  }

  async cancelOrder(
    tracking: string,
    comment: string,
  ): Promise<ECourierCancelResponse> {
    return this.request<ECourierCancelResponse>("/cancel-order", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify({ tracking, comment }),
    });
  }

  async getPackages(): Promise<ECourierPackage[]> {
    return this.request<ECourierPackage[]>("/packages", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify({}),
    });
  }

  async fraudCheck(number: string): Promise<ECourierFraudCheckResponse> {
    return this.request<ECourierFraudCheckResponse>("/fraud-status-check", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify({ number }),
    });
  }

  async getCities(): Promise<ECourierCity[]> {
    return this.request<ECourierCity[]>("/city-list", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify({}),
    });
  }

  async getThanas(city: string): Promise<ECourierThana[]> {
    const raw = await this.request<{
      success: boolean;
      message: ECourierThana[];
    }>("/thana-list", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify({ city }),
    });
    return raw.message;
  }

  async getAreas(postcode: string): Promise<ECourierThana[]> {
    const raw = await this.request<{
      success: boolean;
      message: ECourierThana[];
    }>("/area-list", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify({ postcode }),
    });
    return raw.message;
  }

  async getBranches(): Promise<ECourierBranch[]> {
    const raw = await this.request<{
      success: boolean;
      message: ECourierBranch[];
    }>("/branch-list", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify({}),
    });
    return raw.message;
  }

  async getPaymentStatus(tracking: string): Promise<ECourierPaymentStatus> {
    return this.request<ECourierPaymentStatus>("/payment-status", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify({ tracking }),
    });
  }

  async trackChild(
    productId?: string,
    ecr?: string,
  ): Promise<ECourierTrackingResponse> {
    const body: Record<string, string> = {};
    if (productId) body.product_id = productId;
    if (ecr) body.ecr = ecr;

    return this.request<ECourierTrackingResponse>("/track-child", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify(body),
    });
  }

  async cancelChildOrder(
    tracking: string,
    comment: string,
  ): Promise<ECourierCancelResponse> {
    return this.request<ECourierCancelResponse>("/cancel-order-child", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify({ tracking, comment }),
    });
  }
}

export default ECourier;

import type {
  RedxAreasResponse,
  RedxChargeCalculatorParams,
  RedxChargeCalculatorResponse,
  RedxCreateParcelRequest,
  RedxCreateParcelResponse,
  RedxCreatePickupStoreRequest,
  RedxParcelInfo,
  RedxPickupStore,
  RedxPickupStoreResponse,
  RedxPickupStoresResponse,
  RedxConfig,
  RedxTrackingResponse,
  RedxUpdateParcelRequest,
  RedxUpdateParcelResponse,
  RedxWebhookPayload,
} from "../types/redx.types.js";
import {
  getHeader,
  parseWebhookBody,
  requireWebhookSecret,
  requireField,
  type WebhookHeaders,
} from "../utils/webhook.js";

const JSON_HEADERS = { "Content-Type": "application/json" };

class Redx {
  private api_key: string;
  private base_url: string;
  private webhookToken?: string;

  constructor(config: RedxConfig) {
    this.api_key = config.api_token;
    this.webhookToken = config.webhook_token;
    this.base_url =
      config.base_url?.replace(/\/+$/, "") ??
      "https://openapi.redx.com.bd/v1.0.0-beta";
  }

  private headers() {
    return {
      "API-ACCESS-TOKEN": this.api_key,
    };
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const res = await fetch(`${this.base_url}${path}`, {
      ...init,
      headers: { ...this.headers(), ...init.headers },
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Redx API error ${res.status}: ${body}`);
    }

    return res.json() as Promise<T>;
  }

  async trackParcel(parcelId: string): Promise<RedxTrackingResponse> {
    return this.request(`/parcel/track/${parcelId}`);
  }

  async parcelInfo(trackingId: string): Promise<RedxParcelInfo> {
    return this.request(`/parcel/info/${trackingId}`);
  }

  async createParcel(
    payload: RedxCreateParcelRequest,
  ): Promise<RedxCreateParcelResponse> {
    return this.request("/parcel", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify(payload),
    });
  }

  async updateParcel(
    payload: RedxUpdateParcelRequest,
  ): Promise<RedxUpdateParcelResponse> {
    return this.request("/parcels", {
      method: "PATCH",
      headers: JSON_HEADERS,
      body: JSON.stringify(payload),
    });
  }

  async getAreas(): Promise<RedxAreasResponse> {
    return this.request("/areas");
  }

  async getAreasByPostCode(postCode: number): Promise<RedxAreasResponse> {
    const query = new URLSearchParams({ post_code: String(postCode) });
    return this.request(`/areas?${query.toString()}`);
  }

  async getAreasByDistrict(districtName: string): Promise<RedxAreasResponse> {
    const query = new URLSearchParams({ district_name: districtName });
    return this.request(`/areas?${query.toString()}`);
  }

  async createPickupStore(
    payload: RedxCreatePickupStoreRequest,
  ): Promise<RedxPickupStore> {
    return this.request("/pickup/store", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify(payload),
    });
  }

  async getPickupStores(): Promise<RedxPickupStoresResponse> {
    return this.request("/pickup/stores");
  }

  async pickupStoreDetails(
    pickupStoreId: number,
  ): Promise<RedxPickupStoreResponse> {
    return this.request(`/pickup/store/info/${pickupStoreId}`);
  }

  async calculateCharge(
    params: RedxChargeCalculatorParams,
  ): Promise<RedxChargeCalculatorResponse> {
    const query = new URLSearchParams({
      delivery_area_id: String(params.delivery_area_id),
      pickup_area_id: String(params.pickup_area_id),
      cash_collection_amount: String(params.cash_collection_amount),
      weight: String(params.weight),
    });

    return this.request(`/charge/charge_calculator?${query.toString()}`);
  }

  update(body: string | object, headers: WebhookHeaders): RedxWebhookPayload {
    const token = requireWebhookSecret(
      this.webhookToken,
      "Redx",
      "webhook_token",
    );

    const tokenHeader = getHeader(headers, "API-ACCESS-TOKEN");
    if (!tokenHeader) {
      throw new Error(
        "Redx webhook verification failed: missing API-ACCESS-TOKEN header",
      );
    }

    if (tokenHeader.replace(/^Bearer\s+/i, "") !== token) {
      throw new Error(
        "Redx webhook verification failed: invalid API access token",
      );
    }

    const payload = parseWebhookBody(body);

    requireField(payload, "tracking_number");
    requireField(payload, "status");

    const validStatuses = [
      "ready-for-delivery",
      "delivery-in-progress",
      "delivered",
      "agent-hold",
      "agent-returning",
      "returned",
      "agent-area-change",
    ];

    if (!validStatuses.includes(payload.status as string)) {
      throw new Error(
        `Invalid webhook payload: unknown status: ${String(payload.status)}`,
      );
    }

    return payload as unknown as RedxWebhookPayload;
  }
}

export default Redx;

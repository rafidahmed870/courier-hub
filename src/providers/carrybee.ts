import type {
  CarrybeeConfig,
  CarrybeeCreateOrder,
  CarrybeeOrderResponse,
  CarrybeeBulkOrder,
  CarrybeeBulkResponse,
  CarrybeeOrderDetails,
  CarrybeeCancelResponse,
  CarrybeeCity,
  CarrybeeZone,
  CarrybeeArea,
  CarrybeeAreaSuggestion,
  CarrybeeAddressDetails,
  CarrybeeCreateStore,
  CarrybeeStoreResponse,
  CarrybeeStore,
  CarrybeeReversePickup,
  CarrybeeReversePickupResponse,
  CarrybeeExchange,
  CarrybeeExchangeResponse,
  CarrybeeWebhookPayload,
} from "../types/carrybee.types.js";
import {
  assertSecretMatch,
  getHeader,
  parseWebhookBody,
  requireWebhookSecret,
  requireField,
  type WebhookHeaders,
} from "../utils/webhook.js";

const JSON_HEADERS = { "Content-Type": "application/json" };

class Carrybee {
  private clientId: string;
  private clientSecret: string;
  private clientContext: string;
  private baseUrl: string;
  private webhookSecret?: string;

  constructor(config: CarrybeeConfig) {
    this.clientId = config.clientId;
    this.clientSecret = config.clientSecret;
    this.clientContext = config.clientContext;
    this.webhookSecret = config.webhook_secret;
    this.baseUrl =
      config.base_url?.replace(/\/+$/, "") ?? "https://developers.carrybee.com";
  }

  private headers(): Record<string, string> {
    return {
      "Content-Type": "application/json",
      "Client-ID": this.clientId,
      "Client-Secret": this.clientSecret,
      "Client-Context": this.clientContext,
    };
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: { ...this.headers(), ...init.headers },
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Carrybee API error ${res.status}: ${body}`);
    }

    return res.json() as Promise<T>;
  }

  async createOrder(data: CarrybeeCreateOrder): Promise<CarrybeeOrderResponse> {
    const raw = await this.request<{
      error: boolean;
      message: string;
      data: { order: CarrybeeOrderResponse["order"] };
    }>("/api/v2/orders", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify(data),
    });
    return { order: raw.data.order };
  }

  async createBulkOrder(
    bulkOrder: CarrybeeBulkOrder,
  ): Promise<CarrybeeBulkResponse> {
    return this.request<CarrybeeBulkResponse>("/api/v2/orders-bulk", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify(bulkOrder.orders),
    });
  }

  async getOrderDetails(consignmentId: string): Promise<CarrybeeOrderDetails> {
    const raw = await this.request<{
      error: boolean;
      message: string;
      data: CarrybeeOrderDetails;
    }>(`/api/v2/orders/${consignmentId}/details`);
    return raw.data;
  }

  async cancelOrder(
    consignmentId: string,
    cancellationReason: string,
  ): Promise<CarrybeeCancelResponse> {
    return this.request<CarrybeeCancelResponse>(
      `/api/v2/orders/${consignmentId}/cancel`,
      {
        method: "POST",
        headers: JSON_HEADERS,
        body: JSON.stringify({ cancellation_reason: cancellationReason }),
      },
    );
  }

  async getCities(): Promise<CarrybeeCity[]> {
    const raw = await this.request<{
      error: boolean;
      message: string;
      data: { cities: CarrybeeCity[] };
    }>("/api/v2/cities");
    return raw.data.cities;
  }

  async getZones(cityId: number): Promise<CarrybeeZone[]> {
    const raw = await this.request<{
      error: boolean;
      message: string;
      data: { zones: CarrybeeZone[] };
    }>(`/api/v2/cities/${cityId}/zones`);
    return raw.data.zones;
  }

  async getAreas(cityId: number, zoneId: number): Promise<CarrybeeArea[]> {
    const raw = await this.request<{
      error: boolean;
      message: string;
      data: { areas: CarrybeeArea[] };
    }>(`/api/v2/cities/${cityId}/zones/${zoneId}/areas`);
    return raw.data.areas;
  }

  async searchAreas(search: string): Promise<CarrybeeAreaSuggestion[]> {
    const query = new URLSearchParams({ search });
    const raw = await this.request<{
      error: boolean;
      message: string;
      data: { items: CarrybeeAreaSuggestion[] };
    }>(`/api/v2/area-suggestion?${query.toString()}`);
    return raw.data.items;
  }

  async getAddressDetails(query: string): Promise<CarrybeeAddressDetails> {
    const raw = await this.request<{
      error: boolean;
      message: string;
      data: CarrybeeAddressDetails;
    }>("/api/v2/address-details", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify({ query }),
    });
    return raw.data;
  }

  async createStore(
    storeData: CarrybeeCreateStore,
  ): Promise<CarrybeeStoreResponse> {
    return this.request<CarrybeeStoreResponse>("/api/v2/stores", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify(storeData),
    });
  }

  async getStores(): Promise<CarrybeeStore[]> {
    const raw = await this.request<{
      error: boolean;
      message: string;
      data: { stores: CarrybeeStore[] };
    }>("/api/v2/stores");
    return raw.data.stores;
  }

  async createReversePickup(
    pickupData: CarrybeeReversePickup,
  ): Promise<CarrybeeReversePickupResponse> {
    const raw = await this.request<{
      error: boolean;
      message: string;
      data: CarrybeeReversePickupResponse;
    }>("/api/v2/orders/reverse-pickup", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify(pickupData),
    });
    return raw.data;
  }

  async createReversePickupFromOrder(
    consignmentId: string,
    pickupData?: Partial<CarrybeeReversePickup>,
  ): Promise<CarrybeeReversePickupResponse> {
    const raw = await this.request<{
      error: boolean;
      message: string;
      data: CarrybeeReversePickupResponse;
    }>(`/api/v2/orders/${consignmentId}/reverse-pickup`, {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify(pickupData ?? {}),
    });
    return raw.data;
  }

  async createExchange(
    consignmentId: string,
    exchangeData: CarrybeeExchange,
  ): Promise<CarrybeeExchangeResponse> {
    const raw = await this.request<{
      error: boolean;
      message: string;
      data: { order: CarrybeeExchangeResponse["order"] };
    }>(`/api/v2/orders/${consignmentId}/exchange`, {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify(exchangeData),
    });
    return { order: raw.data.order };
  }

  update(
    body: string | object,
    headers: WebhookHeaders,
  ): CarrybeeWebhookPayload {
    const secret = requireWebhookSecret(this.webhookSecret, "Carrybee");

    assertSecretMatch(
      "Carrybee",
      "X-Carrybee-Webhook-Signature",
      getHeader(headers, "X-Carrybee-Webhook-Signature"),
      secret,
    );

    const payload = parseWebhookBody(body);

    requireField(payload, "event");
    requireField(payload, "store_id");
    requireField(payload, "consignment_id");
    requireField(payload, "merchant_order_id");
    requireField(payload, "timestamptz");

    return payload as unknown as CarrybeeWebhookPayload;
  }
}

export default Carrybee;

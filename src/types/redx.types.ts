export interface RedxConfig {
  api_token: string;
  base_url?: string;
  webhook_token?: string;
}

export interface RedxTrackingResponse {
  tracking: {
    message_en: string;
    message_bn: string;
    time: string;
  }[];
}

export interface RedxParcelInfo {
  parcel: {
    tracking_id: string;
    customer_address: string;
    delivery_area: string;
    delivery_area_id: number;
    charge: number;
    customer_name: string;
    customer_phone: string;
    cash_collection_amount: number;
    parcel_weight: number;
    merchant_invoice_id: string;
    status: string;
    instruction: string;
    created_at: string;
    delivery_type: string;
    value: string;
    pickup_location: {
      id: number;
      name: string;
      address: string;
      area: string;
      area_id: number;
    };
  };
}

export interface RedxParcelDetail {
  name: string;
  category: string;
  value: number;
}

export interface RedxCreateParcelRequest {
  customer_name: string;
  customer_phone: string;
  delivery_area: string;
  delivery_area_id: number;
  customer_address: string;
  cash_collection_amount: string;
  parcel_weight: string;
  value: string;
  merchant_invoice_id?: string;
  paid_return_charge?: number;
  instruction?: string;
  type?: string;
  is_closed_box?: boolean;
  pickup_store_id?: string;
  parcel_details_json?: RedxParcelDetail[];
}

export interface RedxCreateParcelResponse {
  tracking_id: string;
}

export interface RedxUpdateParcelDetails {
  property_name: string;
  new_value: string;
  reason?: string;
}

export interface RedxUpdateParcelRequest {
  entity_type: string;
  entity_id: string;
  update_details: RedxUpdateParcelDetails;
}

export interface RedxUpdateParcelResponse {
  success: boolean;
  message: string;
}

export interface RedxArea {
  id: number;
  name: string;
  post_code: number;
  division_name: string;
  zone_id: number;
}

export interface RedxAreasResponse {
  areas: RedxArea[];
}

export interface RedxCreatePickupStoreRequest {
  name: string;
  phone: string;
  address: string;
  area_id: number;
}

export interface RedxPickupStore {
  id: number;
  name: string;
  address: string;
  area_name: string;
  area_id: number;
  phone: string;
  created_at?: string;
}

export interface RedxPickupStoresResponse {
  pickup_stores: RedxPickupStore[];
}

export interface RedxPickupStoreResponse {
  pickup_store: RedxPickupStore;
}

export interface RedxChargeCalculatorParams {
  delivery_area_id: number;
  pickup_area_id: number;
  cash_collection_amount: number;
  weight: number;
}

export interface RedxChargeCalculatorResponse {
  deliveryCharge: number;
  codCharge: number;
}

export type RedxWebhookStatus =
  | "ready-for-delivery"
  | "delivery-in-progress"
  | "delivered"
  | "agent-hold"
  | "agent-returning"
  | "returned"
  | "agent-area-change";

export type RedxWebhookDeliveryType =
  | "regular"
  | "reverse"
  | "exchange-delivery"
  | "exchange-return"
  | "partial-delivery"
  | "partial-return";

export interface RedxWebhookPayload {
  tracking_number: string;
  timestamp: string;
  status: RedxWebhookStatus;
  message_en: string;
  message_bn: string;
  invoice_number: string;
  delivery_type: RedxWebhookDeliveryType;
}

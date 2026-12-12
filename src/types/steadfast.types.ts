export interface SteadfastConfig {
  api_key: string;
  secret_key: string;
  base_url?: string;
  webhook_secret?: string;
}

export interface SteadfastCreateOrderRequest {
  invoice: string;
  recipient_name: string;
  recipient_email?: string;
  recipient_phone: string;
  alternative_phone?: string;
  recipient_address: string;
  cod_amount: string;
  note?: string;
  item_description?: string;
  delivery_type?: number;
}

export interface SteadfastCreateOrderResponse {
  status: number;
  message: string;
  consignment: {
    id: number;
    invoice: string;
    tracking_code: string;
    tracking_link: string;
    recipient_name: string;
    recipient_phone: string;
    recipient_address: string;
    recipient_email?: string;
    alternative_phone?: string;
    item_description?: string;
    total_lot?: number;
    cod_amount: string;
    exchange: boolean;
    status: string;
    note?: string;
    created_at: string;
    updated_at: string;
  };
}

export interface SteadfastCreateBulkOrderRequest {
  data: SteadfastCreateOrderRequest[];
}

export interface SteadfastCreateBulkOrderResponse {
  status: number;
  message: string;
  data: SteadfastCreateOrderResponse[];
}

export interface SteadfastStatusCheckResponse {
  status: number;
  delivery_status: string;
}

export interface SteadfastTrackingItem {
  consignment_id: number;
  tracking_type: number;
  text: string;
  created_at: string;
}

export interface SteadfastTrackingsResponse {
  status: number;
  tracking: SteadfastTrackingItem[];
}

export interface SteadfastGetBalanceResponse {
  status: number;
  current_balance: number;
}

export interface SteadfastFraudCheckResponse {
  status: number;
  phone: string;
  delivery_ratio: number;
  cancellation_ratio: number;
  volume_band: string;
  volume_range: string;
  delivered_count: number;
  cancelled_count: number;
  total_reports: number;
  fraud_categories: string[];
  score: number | null;
  level: string | null;
  reasons: string[];
  scoring_disabled: boolean;
  doubtful_reports: boolean;
}

export interface SteadfastWebhookDeliveryStatus {
  notification_type: "delivery_status";
  consignment_id: number;
  invoice: string;
  cod_amount: number;
  status:
    "pending" | "delivered" | "partial_delivered" | "cancelled" | "unknown";
  delivery_charge: number;
  tracking_message: string;
  updated_at: string;
}

export interface SteadfastWebhookTrackingUpdate {
  notification_type: "tracking_update";
  consignment_id: number;
  invoice: string;
  tracking_message: string;
  updated_at: string;
}

export type SteadfastWebhookPayload =
  SteadfastWebhookDeliveryStatus | SteadfastWebhookTrackingUpdate;

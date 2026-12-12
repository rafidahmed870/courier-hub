export interface PaperflyConfig {
  username: string;
  password: string;
  apiKey: string;
  base_url?: string;
  webhook_secret?: string;
}

export interface PaperflyCreateOrder {
  merchantOrderReference: string;
  storeName: string;
  productBrief: string;
  packagePrice: string;
  max_weight: string;
  customerName: string;
  customerAddress: string;
  customerPhone: string;
  orderType?: string;
  exchangeDescription?: string;
  exchangePrice?: string;
  exchangeWeight?: string;
}

export interface PaperflyOrderResponse {
  success: {
    message: string;
    tracking_number: string;
    tracking_barcode: string;
  };
  response_code: number;
}

export interface PaperflyTrackingStatus {
  invNum: string;
  receivedAmount: string;
  Pick: string | null;
  PickTime: string | null;
  inTransit: string;
  inTransitTime: string;
  ReceivedAtPoint: string;
  ReceivedAtPointTime: string;
  PickedForDelivery: string;
  PickedForDeliveryTime: string;
  Delivered: string;
  DeliveredTime: string;
  Returned: string;
  ReturnedTime: string;
  Partial: string;
  PartialTime: string;
  onHoldSchedule: string;
  close: string;
  closeTime: string;
}

export interface PaperflyTrackingResponse {
  success: {
    message: string;
    trackingStatus: PaperflyTrackingStatus[];
  };
  response_code: number;
}

export interface PaperflyCancelResponse {
  success: {
    message: string;
    response_code: number;
  };
}

export type PaperflyWebhookEvent =
  | "parcel.created"
  | "parcel.invoiced"
  | "parcel.cancelled"
  | "parcel.picked_up"
  | "parcel.in_transit"
  | "parcel.received_at_point"
  | "parcel.assigned_for_delivery"
  | "parcel.delivered"
  | "parcel.partial"
  | "parcel.exchange"
  | "parcel.on_hold"
  | "parcel.return"
  | "parcel.return_transit"
  | "parcel.return_to_merchant";

export interface PaperflyWebhookRecipient {
  name: string;
  phone: string;
  address: string;
}

export interface PaperflyWebhookPayload {
  event: PaperflyWebhookEvent;
  timestamp: string;
  data: {
    order_number: string;
    merchant_order_reference: string;
    barcode?: string;
    package_price?: number;
    recipient?: PaperflyWebhookRecipient;
    special_instruction?: string;
    status?: string;
    journey?: string;
    journey_type?: string;
    hub_code?: string;
    action_datetime?: string;
    action_date_time?: string;
    collected_amount?: number;
    receiver_phone_number?: string | null;
    Delivery_Officer_Phone?: string;
    hold_reason?: string;
    return_reason?: string;
    return_invoice_number?: string;
    return_challan_file?: string;
  };
}

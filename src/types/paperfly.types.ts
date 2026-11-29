export interface PaperflyConfig {
  username: string;
  password: string;
  apiKey: string;
  base_url?: string;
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

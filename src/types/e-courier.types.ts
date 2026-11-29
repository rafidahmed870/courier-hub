export interface ECourierConfig {
  apiKey: string;
  apiSecret: string;
  userId: string;
  base_url?: string;
}

export interface ECourierCreateOrder {
  recipient_name: string;
  recipient_mobile: string;
  recipient_city: string;
  recipient_thana: string;
  recipient_area: string;
  recipient_address: string;
  package_code: string;
  product_price: number;
  payment_method: string;
  recipient_zip: string;
  parcel_type?: string;
  requested_delivery_time?: string;
  product_id?: string;
  pick_address?: string;
  pick_hub?: number;
  comments?: string;
  number_of_item?: number;
  actual_product_price?: number;
  special_instruction?: string;
  pgwid?: string;
  pgwtxn_id?: string;
}

export interface ECourierOrderResponse {
  errors: string[];
  response_code: number;
  message: string;
  ID: string;
}

export interface ECourierTrackingData {
  status: string[][];
  REFID: string;
  company: string;
  product_id: string;
  r_name: string;
  r_mobile: string;
  r_address: string;
  r_area: string;
  r_type: string;
  r_time: string;
  agent: string;
  paymentmethod: string;
  paymentclear: string;
  r_timing: string;
  r_coverage: string;
  r_weight: string;
  product_price: string;
  shipping_price: string;
  cod: number;
}

export interface ECourierTrackingResponse {
  response_code: number;
  message: string;
  query_data: string | ECourierTrackingData[];
}

export interface ECourierCancelResponse {
  success: string;
  message: string;
}

export interface ECourierPackage {
  package_name: string;
  package_code: string;
  shipping_charge: string;
  weight: string;
  delivery_time: string;
  coverage_id: string;
  coverage: string;
}

export interface ECourierFraudCheckResponse {
  success: boolean;
  response_code: number;
  customer_status: string;
  message: string[];
}

export interface ECourierCity {
  name: string;
  value: string;
}

export interface ECourierThana {
  name: string;
  value: string;
}

export interface ECourierBranch {
  name: string;
  value: number;
}

export interface ECourierPaymentStatus {
  success: boolean;
  message: string;
}

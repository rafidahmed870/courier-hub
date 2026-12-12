# RedX Provider Guide

## Setup

### Using `CourierHub` (Recommended)

```typescript
import { CourierHub } from "courier-hub";

const hub = new CourierHub({
  redx: {
    api_token: "your_api_token",
    // base_url is optional, defaults to https://openapi.redx.com.bd/v1.0.0-beta
  },
});

const redx = hub.Redx;
```

### Using `Redx` directly

```typescript
import { Redx } from "courier-hub/providers";

const redx = new Redx({
  api_token: "your_api_token",
});
```

---

## Methods

### `createParcel(payload)`

Creates a new parcel for delivery.

| Field                    | Type              | Required |
|--------------------------|-------------------|----------|
| `customer_name`          | `string`          | ✅        |
| `customer_phone`         | `string`          | ✅        |
| `delivery_area`          | `string`          | ✅        |
| `delivery_area_id`       | `number`          | ✅        |
| `customer_address`       | `string`          | ✅        |
| `cash_collection_amount` | `string`          | ✅        |
| `parcel_weight`          | `string`          | ✅        |
| `value`                  | `string`          | ✅        |
| `merchant_invoice_id`    | `string`          | ❌        |
| `paid_return_charge`     | `number`          | ❌        |
| `instruction`            | `string`          | ❌        |
| `type`                   | `string`          | ❌        |
| `is_closed_box`          | `boolean`         | ❌        |
| `pickup_store_id`        | `string`          | ❌        |
| `parcel_details_json`    | `RedxParcelDetail[]` | ❌     |

```typescript
const response = await redx.createParcel({
  customer_name: "Rahim Uddin",
  customer_phone: "01700000000",
  delivery_area: "Mohammadpur(Dhaka)",
  delivery_area_id: 1,
  customer_address: "House 5, Road 2, Mirpur 10, Dhaka",
  cash_collection_amount: "850",
  parcel_weight: "500",
  value: "1000",
  merchant_invoice_id: "INV-001",
});

console.log(response);
// {
//   tracking_id: "RXXXXXXXXXXX"
// }
```

---

### `updateParcel(payload)`

Updates a property of an existing parcel (e.g. address, cash amount).

| Field           | Type                  | Required |
|-----------------|-----------------------|----------|
| `entity_type`   | `string`              | ✅        |
| `entity_id`     | `string`              | ✅        |
| `update_details`| `RedxUpdateParcelDetails` | ✅   |

```typescript
const response = await redx.updateParcel({
  entity_type: "parcel-tracking-id",
  entity_id: "RXXXXXXXXXXX",
  update_details: {
    property_name: "cash_collection_amount",
    new_value: "900",
    reason: "Price correction",
  },
});

console.log(response);
// {
//   success: true,
//   message: "Request Accepted"
// }
```

---

### `trackParcel(parcelId)`

Returns the full tracking timeline for a parcel.

| Parameter   | Type     | Required |
|-------------|----------|----------|
| `parcelId`  | `string` | ✅        |

```typescript
const response = await redx.trackParcel("RXXXXXXXXXXX");

console.log(response);
// {
//   tracking: [
//     { message_en: "Parcel picked up", message_bn: "পার্সেল সংগ্রহ করা হয়েছে", time: "2024-01-16 09:00:00" },
//     { message_en: "In transit to hub", message_bn: "হাবে পাঠানো হচ্ছে",         time: "2024-01-16 14:30:00" },
//     { message_en: "Delivered",         message_bn: "ডেলিভারি সম্পন্ন",           time: "2024-01-17 13:45:00" }
//   ]
// }
```

---

### `parcelInfo(trackingId)`

Returns full details of a parcel by its tracking ID.

| Parameter     | Type     | Required |
|---------------|----------|----------|
| `trackingId`  | `string` | ✅        |

```typescript
const response = await redx.parcelInfo("RXXXXXXXXXXX");

console.log(response);
// {
//   parcel: {
//     tracking_id: "RXXXXXXXXXXX",
//     customer_address: "House 5, Road 2, Mirpur 10, Dhaka",
//     delivery_area: "Mohammadpur(Dhaka)",
//     delivery_area_id: 1,
//     charge: 60,
//     customer_name: "Rahim Uddin",
//     customer_phone: "01700000000",
//     cash_collection_amount: 850,
//     parcel_weight: 500,
//     merchant_invoice_id: "INV-001",
//     status: "delivered",
//     instruction: "",
//     created_at: "2024-01-15T10:30:00.000000Z",
//     delivery_type: "normal",
//     value: "1000",
//     pickup_location: {
//       id: 7,
//       name: "Main Warehouse",
//       address: "House 5, Road 2, Mirpur 10, Dhaka",
//       area: "Mirpur(Dhaka)",
//       area_id: 2
//     }
//   }
// }
```

---

### `getAreas()`

Returns all delivery areas.

```typescript
const response = await redx.getAreas();

console.log(response);
// {
//   areas: [
//     { id: 1, name: "Mohammadpur(Dhaka)", post_code: 1207, division_name: "Dhaka", zone_id: 1 },
//     { id: 2, name: "Mirpur(Dhaka)",      post_code: 1216, division_name: "Dhaka", zone_id: 1 },
//     ...
//   ]
// }
```

---

### `getAreasByPostCode(postCode)`

Filters delivery areas by post code.

| Parameter   | Type     | Required |
|-------------|----------|----------|
| `postCode`  | `number` | ✅        |

```typescript
const response = await redx.getAreasByPostCode(1207);

console.log(response);
// {
//   areas: [
//     { id: 1, name: "Mohammadpur(Dhaka)", post_code: 1207, division_name: "Dhaka", zone_id: 1 }
//   ]
// }
```

---

### `getAreasByDistrict(districtName)`

Filters delivery areas by district name.

| Parameter      | Type     | Required |
|----------------|----------|----------|
| `districtName` | `string` | ✅        |

```typescript
const response = await redx.getAreasByDistrict("Sylhet");

console.log(response);
// {
//   areas: [
//     { id: 50, name: "Zindabazar(Sylhet)", post_code: 3100, division_name: "Sylhet", zone_id: 10 },
//     ...
//   ]
// }
```

---

### `createPickupStore(payload)`

Creates a new pickup store / warehouse.

| Field      | Type     | Required |
|------------|----------|----------|
| `name`     | `string` | ✅        |
| `phone`    | `string` | ✅        |
| `address`  | `string` | ✅        |
| `area_id`  | `number` | ✅        |

```typescript
const store = await redx.createPickupStore({
  name: "Main Warehouse",
  phone: "8801898000999",
  address: "House 5, Road 2, Mirpur 10, Dhaka",
  area_id: 2,
});

console.log(store);
// {
//   id: 7,
//   name: "Main Warehouse",
//   address: "House 5, Road 2, Mirpur 10, Dhaka",
//   area_name: "Mirpur(Dhaka)",
//   area_id: 2,
//   phone: "8801898000999",
//   created_at: "2024-01-15T10:30:00.000000Z"
// }
```

---

### `getPickupStores()`

Returns all pickup stores under your account.

```typescript
const response = await redx.getPickupStores();

console.log(response);
// {
//   pickup_stores: [
//     {
//       id: 7,
//       name: "Main Warehouse",
//       address: "House 5, Road 2, Mirpur 10, Dhaka",
//       area_name: "Mirpur(Dhaka)",
//       area_id: 2,
//       phone: "8801898000999"
//     }
//   ]
// }
```

---

### `pickupStoreDetails(pickupStoreId)`

Returns details of a specific pickup store.

| Parameter       | Type     | Required |
|-----------------|----------|----------|
| `pickupStoreId` | `number` | ✅        |

```typescript
const response = await redx.pickupStoreDetails(7);

console.log(response);
// {
//   pickup_store: {
//     id: 7,
//     name: "Main Warehouse",
//     address: "House 5, Road 2, Mirpur 10, Dhaka",
//     area_name: "Mirpur(Dhaka)",
//     area_id: 2,
//     phone: "8801898000999"
//   }
// }
```

---

### `calculateCharge(params)`

Calculates the delivery charge for a given route and weight.

| Parameter                | Type     | Required |
|--------------------------|----------|----------|
| `delivery_area_id`       | `number` | ✅        |
| `pickup_area_id`         | `number` | ✅        |
| `cash_collection_amount` | `number` | ✅        |
| `weight`                 | `number` | ✅        |

```typescript
const response = await redx.calculateCharge({
  delivery_area_id: 1,
  pickup_area_id: 2,
  cash_collection_amount: 850,
  weight: 500,
});

console.log(response);
// {
//   deliveryCharge: 60,
//   codCharge: 25
// }
```

---

## Error Handling

All methods throw an `Error` on API failure. Wrap calls in `try/catch`:

```typescript
try {
  const parcel = await redx.createParcel({ ... });
} catch (error) {
  console.error(error.message);
  // "Redx API error 401: Unauthorized"
}
```


## Webhooks

Enable by passing `webhook_token` in the RedX config:

```typescript
const hub = new CourierHub({
  redx: {
    api_token: "...",
    webhook_token: "your_webhook_token",
  },
});
```

Verification: RedX sends your token in the `API-ACCESS-TOKEN` header (optionally `Bearer`-prefixed).

```typescript
app.post("/api/webhooks/redx", async (req, res) => {
  try {
    const payload = hub.Redx.update(req.body, req.headers);
    console.log(payload.tracking_number, payload.status);
    res.sendStatus(200);
  } catch (error) {
    res.status(401).json({ error: (error as Error).message });
  }
});
```

Returned payload type:

```typescript
{
  tracking_number: "21A427TU4BN3R",
  timestamp: "2025-03-02T12:45:30.000Z",
  status: "delivered",          // see status list below
  message_en: "Package is delivered successfully",
  message_bn: "পার্সেলটি সফলভাবে ডেলিভারি করা হয়েছে",
  invoice_number: "INV-67890",
  delivery_type: "regular"
}
```

Valid `status` values (anything else throws):

| Status | Meaning |
|--------|---------|
| `ready-for-delivery` | Parcel received from merchant |
| `delivery-in-progress` | Dispatched to rider |
| `delivered` | Delivered by rider |
| `agent-hold` | On hold with agent |
| `agent-returning` | Return in progress |
| `returned` | Returned |
| `agent-area-change` | Area change in progress |

Valid `delivery_type` values: `regular`, `reverse`, `exchange-delivery`, `exchange-return`, `partial-delivery`, `partial-return`.

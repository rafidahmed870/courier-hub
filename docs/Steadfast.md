# Steadfast Provider Guide

## Setup

### Using `CourierHub` (Recommended)

```typescript
import CourierHub from "courier-hub";

const hub = new CourierHub({
  steadfast: {
    api_key: "your_api_key",
    secret_key: "your_secret_key",
    // base_url is optional, defaults to https://portal.packzy.com/api/v1
  },
});

const steadfast = hub.Steadfast;
```

### Using `Steadfast` directly

```typescript
import { Steadfast } from "courier-hub/providers";

const steadfast = new Steadfast({
  api_key: "your_api_key",
  secret_key: "your_secret_key",
});
```

---

## Methods

### `createOrder(data)`

Creates a single delivery order.

| Field               | Type     | Required |
|---------------------|----------|----------|
| `invoice`           | `string` | ✅        |
| `recipient_name`    | `string` | ✅        |
| `recipient_phone`   | `string` | ✅        |
| `recipient_address` | `string` | ✅        |
| `cod_amount`        | `string` | ✅        |
| `recipient_email`   | `string` | ❌        |
| `alternative_phone` | `string` | ❌        |
| `note`              | `string` | ❌        |
| `item_description`  | `string` | ❌        |
| `delivery_type`     | `number` | ❌        |

```typescript
const response = await steadfast.createOrder({
  invoice: "INV-001",
  recipient_name: "Rahim Uddin",
  recipient_phone: "01700000000",
  recipient_address: "House 5, Road 2, Mirpur 10, Dhaka",
  cod_amount: "850",
  note: "Please call before delivery",
  item_description: "T-shirt x2",
});

console.log(response);
// {
//   status: 200,
//   message: "Consignment has been created successfully.",
//   consignment: {
//     id: 123456,
//     invoice: "INV-001",
//     tracking_code: "SFXXXXXXXXXXX",
//     tracking_link: "https://steadfast.com.bd/t/SFXXXXXXXXXXX",
//     recipient_name: "Rahim Uddin",
//     recipient_phone: "01700000000",
//     recipient_address: "House 5, Road 2, Mirpur 10, Dhaka",
//     cod_amount: "850",
//     exchange: false,
//     status: "in_review",
//     note: "Please call before delivery",
//     created_at: "2024-01-15T10:30:00.000000Z",
//     updated_at: "2024-01-15T10:30:00.000000Z"
//   }
// }
```

---

### `createBulkOrders(data)`

Creates multiple orders in a single request.

```typescript
const response = await steadfast.createBulkOrders({
  data: [
    {
      invoice: "INV-002",
      recipient_name: "Karim Mia",
      recipient_phone: "01811111111",
      recipient_address: "Agrabad, Chattogram",
      cod_amount: "500",
    },
    {
      invoice: "INV-003",
      recipient_name: "Nasrin Akter",
      recipient_phone: "01922222222",
      recipient_address: "Zindabazar, Sylhet",
      cod_amount: "1200",
    },
  ],
});

console.log(response);
// {
//   status: 200,
//   message: "Consignment has been created successfully.",
//   data: [
//     { status: 200, message: "...", consignment: { id: 111, invoice: "INV-002", tracking_code: "SF111", ... } },
//     { status: 200, message: "...", consignment: { id: 112, invoice: "INV-003", tracking_code: "SF222", ... } }
//   ]
// }
```

---

### `statusByConsignmentId(consignmentId)`

Checks delivery status using the Steadfast consignment ID (numeric).

| Parameter        | Type     | Required |
|------------------|----------|----------|
| `consignmentId`  | `number` | ✅        |

```typescript
const response = await steadfast.statusByConsignmentId(123456);

console.log(response);
// {
//   status: 200,
//   delivery_status: "delivered"
// }
```

---

### `statusByInvoice(invoice)`

Checks delivery status using your own invoice number.

| Parameter  | Type     | Required |
|------------|----------|----------|
| `invoice`  | `string` | ✅        |

```typescript
const response = await steadfast.statusByInvoice("INV-001");

console.log(response);
// {
//   status: 200,
//   delivery_status: "in_review"
// }
```

---

### `statusByTrackingCode(trackingCode)`

Checks delivery status using the Steadfast tracking code.

| Parameter      | Type     | Required |
|----------------|----------|----------|
| `trackingCode` | `string` | ✅        |

```typescript
const response = await steadfast.statusByTrackingCode("SFXXXXXXXXXXX");

console.log(response);
// {
//   status: 200,
//   delivery_status: "delivered_to_courier"
// }
```

---

### `trackingsByInvoice(invoice)`

Returns full tracking history / timeline for an order by invoice number.

| Parameter  | Type     | Required |
|------------|----------|----------|
| `invoice`  | `string` | ✅        |

```typescript
const response = await steadfast.trackingsByInvoice("INV-001");

console.log(response);
// {
//   status: 200,
//   tracking: [
//     { consignment_id: 123456, tracking_type: 1, text: "Order placed", created_at: "2024-01-15T10:30:00Z" },
//     { consignment_id: 123456, tracking_type: 2, text: "Picked up by courier", created_at: "2024-01-16T09:00:00Z" },
//     { consignment_id: 123456, tracking_type: 5, text: "Delivered", created_at: "2024-01-17T14:20:00Z" }
//   ]
// }
```

---

### `getBalance()`

Fetches your current account balance.

```typescript
const response = await steadfast.getBalance();

console.log(response);
// {
//   status: 200,
//   current_balance: 4500.75
// }
```

---

### `fraudCheck(phone)`

Checks the fraud/risk score of a customer phone number based on their delivery history.

| Parameter | Type     | Required |
|-----------|----------|----------|
| `phone`   | `string` | ✅        |

```typescript
const response = await steadfast.fraudCheck("01700000000");

console.log(response);
// {
//   status: 200,
//   phone: "01700000000",
//   delivery_ratio: 0.85,
//   cancellation_ratio: 0.15,
//   volume_band: "medium",
//   volume_range: "10-50",
//   delivered_count: 17,
//   cancelled_count: 3,
//   total_reports: 20,
//   fraud_categories: [],
//   score: 78,
//   level: "low_risk",
//   reasons: [],
//   scoring_disabled: false,
//   doubtful_reports: false
// }
```

---

## Error Handling

All methods throw an `Error` on API failure. Wrap calls in `try/catch`:

```typescript
try {
  const order = await steadfast.createOrder({ ... });
} catch (error) {
  console.error(error.message);
  // "Steadfast API error 422: {"errors":{"invoice":["The invoice has already been taken."]}}"
}
```



## Webhooks

Enable by passing `webhook_secret` in the Steadfast config:

```typescript
const hub = new CourierHub({
  steadfast: {
    api_key: "...",
    secret_key: "...",
    webhook_secret: "your_webhook_secret",
  },
});
```

Verification: Steadfast sends the secret as a Bearer token in the `Authorization` header.

Intercept a webhook with `update()`. It verifies the header, parses the body, validates the `notification_type`, and returns the typed payload:

```typescript
app.post("/api/webhooks/steadfast", async (req, res) => {
  try {
    const payload = hub.Steadfast.update(req.body, req.headers);
    console.log(payload.consignment_id, payload.status);
    res.sendStatus(200);
  } catch (error) {
    res.status(401).json({ error: (error as Error).message });
  }
});
```

`notification_type` discriminates the two payload variants:

**`delivery_status`**

```typescript
{
  notification_type: "delivery_status",
  consignment_id: 12345,
  invoice: "INV-67890",
  cod_amount: 1500,
  status: "delivered",           // pending | delivered | partial_delivered | cancelled | unknown
  delivery_charge: 100,
  tracking_message: "Your package has been delivered successfully.",
  updated_at: "2025-03-02 12:45:30"
}
```

**`tracking_update`**

```typescript
{
  notification_type: "tracking_update",
  consignment_id: 12345,
  invoice: "INV-67890",
  tracking_message: "Package arrived at the sorting center.",
  updated_at: "2025-03-02 13:15:00"
}
```

`update()` throws when the secret is missing from config, the header does not match, or the payload is invalid — catch the error and reply with 401/400 accordingly.

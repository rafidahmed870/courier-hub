# Pathao Provider Guide

## Setup

### Using `CourierHub` (Recommended)

```typescript
import CourierHub from "courier-hub";

const hub = new CourierHub({
  pathao: {
    client_id: "your_client_id",
    client_secret: "your_client_secret",
    username: "your@email.com",
    password: "your_password",
    store_id: 12345,
    // base_url is optional, defaults to https://api-hermes.pathao.com
  },
});

const pathao = hub.Pathao;
```

### Using `Pathao` directly

```typescript
import { Pathao } from "courier-hub/providers";

const pathao = new Pathao({
  client_id: "your_client_id",
  client_secret: "your_client_secret",
  username: "your@email.com",
  password: "your_password",
  store_id: 12345,
});
```

---

## Methods

### `getToken()`

Fetches and caches the access token automatically. Token is refreshed when expired.

> You usually don't need to call this directly — all other methods call it internally.

```typescript
const token = await pathao.getToken();
console.log(token); // "eyJhbGci..."
```

---

### `getCities()`

Returns a list of all available cities.

```typescript
const response = await pathao.getCities();

console.log(response);
// {
//   data: [
//     { city_id: 1, city_name: "Dhaka" },
//     { city_id: 2, city_name: "Chattogram" },
//     ...
//   ]
// }
```

---

### `getZones(cityId)`

Returns all zones under a given city.

| Parameter | Type     | Required |
|-----------|----------|----------|
| `cityId`  | `number` | ✅        |

```typescript
const response = await pathao.getZones(1); // city_id for Dhaka

console.log(response);
// {
//   data: [
//     { zone_id: 101, zone_name: "Mirpur" },
//     { zone_id: 102, zone_name: "Gulshan" },
//     ...
//   ]
// }
```

---

### `getAreas(zoneId)`

Returns all areas under a given zone.

| Parameter | Type     | Required |
|-----------|----------|----------|
| `zoneId`  | `number` | ✅        |

```typescript
const response = await pathao.getAreas(101); // zone_id for Mirpur

console.log(response);
// {
//   data: [
//     { area_id: 5001, area_name: "Mirpur 1" },
//     { area_id: 5002, area_name: "Mirpur 10" },
//     ...
//   ]
// }
```

---

### `calculatePrice(weight, deliveryType?)`

Calculates the delivery price for a given weight.

| Parameter      | Type     | Required | Default |
|----------------|----------|----------|---------|
| `weight`       | `number` | ✅        | —       |
| `deliveryType` | `number` | ❌        | `48`    |

> Delivery type `48` = Normal, `12` = On-demand.

```typescript
const response = await pathao.calculatePrice(0.5); // 0.5 kg, normal delivery

console.log(response);
// {
//   data: {
//     price: 60,
//     discount: 0,
//     plan_id: 3,
//     cod_enabled: true
//   }
// }
```

---

### `createOrder(orderData)`

Creates a single delivery order.

| Field                | Type     | Required |
|----------------------|----------|----------|
| `merchant_order_id`  | `string` | ✅        |
| `recipient_name`     | `string` | ✅        |
| `recipient_phone`    | `string` | ✅        |
| `recipient_address`  | `string` | ✅        |
| `recipient_city`     | `number` | ✅        |
| `recipient_zone`     | `number` | ✅        |
| `recipient_area`     | `number` | ❌        |
| `delivery_type`      | `number` | ✅        |
| `item_type`          | `number` | ✅        |
| `item_quantity`      | `number` | ✅        |
| `item_weight`        | `number` | ✅        |
| `amount_to_collect`  | `number` | ✅        |
| `item_description`   | `string` | ❌        |

```typescript
const response = await pathao.createOrder({
  merchant_order_id: "ORD-001",
  recipient_name: "Rahim Uddin",
  recipient_phone: "01700000000",
  recipient_address: "House 5, Road 2, Mirpur 10",
  recipient_city: 1,    // Dhaka
  recipient_zone: 101,  // Mirpur
  recipient_area: 5002, // Mirpur 10
  delivery_type: 48,    // Normal
  item_type: 2,         // Parcel
  item_quantity: 1,
  item_weight: 0.5,
  amount_to_collect: 850,
  item_description: "T-shirt",
});

console.log(response);
// {
//   message: "Order Created Successfully",
//   data: {
//     order_id: 987654,
//     consignment_id: "DA2110XXXXXXX",
//     merchant_order_id: "ORD-001",
//     order_status: "Pending",
//     delivery_fee: 60
//   }
// }
```

---

### `createBulkOrder(orders)`

Creates multiple orders in a single request.

```typescript
const response = await pathao.createBulkOrder([
  {
    merchant_order_id: "ORD-002",
    recipient_name: "Karim Mia",
    recipient_phone: "01811111111",
    recipient_address: "Agrabad, Chattogram",
    recipient_city: 2,
    recipient_zone: 201,
    delivery_type: 48,
    item_type: 2,
    item_quantity: 1,
    item_weight: 1.0,
    amount_to_collect: 500,
  },
  {
    merchant_order_id: "ORD-003",
    recipient_name: "Nasrin Akter",
    recipient_phone: "01922222222",
    recipient_address: "Zindabazar, Sylhet",
    recipient_city: 3,
    recipient_zone: 301,
    delivery_type: 48,
    item_type: 2,
    item_quantity: 2,
    item_weight: 0.8,
    amount_to_collect: 1200,
  },
]);

console.log(response);
// {
//   message: "Order Created Successfully",
//   data: [
//     { order_id: 111, consignment_id: "DA2110AAAA", merchant_order_id: "ORD-002", order_status: "Pending", delivery_fee: 80 },
//     { order_id: 112, consignment_id: "DA2110BBBB", merchant_order_id: "ORD-003", order_status: "Pending", delivery_fee: 80 }
//   ]
// }
```

---

### `getOrderInfo(consignmentId)`

Fetches current status and details of an order by its consignment ID.

| Parameter        | Type     | Required |
|------------------|----------|----------|
| `consignmentId`  | `string` | ✅        |

```typescript
const response = await pathao.getOrderInfo("DA2110XXXXXXX");

console.log(response);
// {
//   data: {
//     order_id: 987654,
//     consignment_id: "DA2110XXXXXXX",
//     order_status: "Picked",
//     delivery_fee: 60,
//     recipient_name: "Rahim Uddin",
//     recipient_phone: "01700000000",
//     recipient_address: "House 5, Road 2, Mirpur 10",
//     amount_to_collect: 850
//   }
// }
```

---

### `cancelOrder(orderId)`

Cancels a pending order.

| Parameter  | Type     | Required |
|------------|----------|----------|
| `orderId`  | `string` | ✅        |

```typescript
const response = await pathao.cancelOrder("987654");

console.log(response);
// { message: "Order Cancelled Successfully" }
```

---

## Error Handling

All methods throw an `Error` on API failure. Wrap calls in `try/catch`:

```typescript
try {
  const order = await pathao.createOrder({ ... });
} catch (error) {
  console.error(error.message);
  // "Pathao API Error 422: {"message":"Validation failed",...}"
}
```



## Webhooks

Enable by passing `integration_secret` in the Pathao config:

```typescript
const hub = new CourierHub({
  pathao: {
    client_id: "...",
    client_secret: "...",
    username: "...",
    password: "...",
    store_id: 12345,
    integration_secret: "your_integration_secret",
  },
});
```

Two verification modes are supported:

| Method | Verification |
|--------|--------------|
| `update()` | Compares the `X-Pathao-Merchant-Webhook-Integration-Secret` header against your secret |
| `updateWithSignature()` | Verifies the `X-PATHAO-Signature` header as an HMAC-SHA256 hex digest of the raw body |

```typescript
app.post("/api/webhooks/pathao", async (req, res) => {
  try {
    const payload = hub.Pathao.update(req.body, req.headers);
    console.log(payload.event, payload.consignment_id);
    res.sendStatus(200);
  } catch (error) {
    res.status(401).json({ error: (error as Error).message });
  }
});

// HMAC mode
app.post("/api/webhooks/pathao/signature", async (req, res) => {
  try {
    const payload = hub.Pathao.updateWithSignature(req.body, req.headers);
    console.log(payload.event);
    res.sendStatus(200);
  } catch (error) {
    res.status(401).json({ error: (error as Error).message });
  }
});
```

Returned payload type covers every Pathao event (`order.created`, `order.delivered`, `order.returned-to-merchant`, and so on):

```typescript
{
  event: "order.delivered",
  consignment_id: "DL121224VS8TTJ",
  merchant_order_id: "TS-123",
  store_id: 130820,
  updated_at: "2024-12-27 23:53:23",
  timestamp: "2024-12-27T17:53:23+00:00",
  collected_amount: 60          // present on delivery/paid-return/exchange events
  delivery_fee?: number         // present on created/updated events
  reason?: string              // present on failed/on-hold/returned events
  invoice_id?: string          // present on order.paid
  return_consignment_id?: string // present on return events
}
```

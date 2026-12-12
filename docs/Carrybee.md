# Carrybee Provider Guide

## Setup

### Using `CourierHub` (Recommended)

```typescript
import { CourierHub } from "courier-hub";

const hub = new CourierHub({
  carrybee: {
    clientId: "your_client_id",
    clientSecret: "your_client_secret",
    clientContext: "your_client_context",
    // base_url is optional, defaults to https://developers.carrybee.com
  },
});

const carrybee = hub.Carrybee;
```

### Using `Carrybee` directly

```typescript
import { Carrybee } from "courier-hub/providers";

const carrybee = new Carrybee({
  clientId: "your_client_id",
  clientSecret: "your_client_secret",
  clientContext: "your_client_context",
});
```

---

## Methods

### `createOrder(data)`

Creates a single delivery order.

| Field                       | Type      | Required |
|-----------------------------|-----------|----------|
| `store_id`                  | `string`  | ✅        |
| `delivery_type`             | `number`  | ✅        |
| `product_type`              | `number`  | ✅        |
| `recipient_phone`           | `string`  | ✅        |
| `recipient_name`            | `string`  | ✅        |
| `recipient_address`         | `string`  | ✅        |
| `item_weight`               | `number`  | ✅        |
| `merchant_order_id`         | `string`  | ❌        |
| `recipient_secondary_phone` | `string`  | ❌        |
| `city_id`                   | `number`  | ❌        |
| `zone_id`                   | `number`  | ❌        |
| `area_id`                   | `number`  | ❌        |
| `special_instruction`       | `string`  | ❌        |
| `product_description`       | `string`  | ❌        |
| `item_quantity`             | `number`  | ❌        |
| `collectable_amount`        | `number`  | ❌        |
| `is_closed_box`             | `boolean` | ❌        |
| `is_exchange`               | `boolean` | ❌        |

```typescript
const response = await carrybee.createOrder({
  store_id: "STORE-1",
  delivery_type: 48,
  product_type: 1,
  recipient_phone: "01700000000",
  recipient_name: "Rahim Uddin",
  recipient_address: "House 5, Road 2, Mirpur 10, Dhaka",
  item_weight: 500,
  collectable_amount: 850,
  product_description: "T-shirt",
});

console.log(response);
// {
//   order: {
//     consignment_id: "CB2501XXXXXXX",
//     store_id: "STORE-1",
//     merchant_order_id: "",
//     collectable_amount: "850",
//     cod_fee: 42,
//     delivery_fee: "80"
//   }
// }
```

---

### `createBulkOrder(bulkOrder)`

Creates multiple orders in a single request.

```typescript
const response = await carrybee.createBulkOrder({
  orders: [
    {
      store_id: "STORE-1",
      delivery_type: 48,
      product_type: 1,
      recipient_phone: "01811111111",
      recipient_name: "Karim Mia",
      recipient_address: "Agrabad, Chattogram",
      item_weight: 400,
      collectable_amount: 500,
    },
    {
      store_id: "STORE-1",
      delivery_type: 48,
      product_type: 1,
      recipient_phone: "01922222222",
      recipient_name: "Nasrin Akter",
      recipient_address: "Zindabazar, Sylhet",
      item_weight: 600,
      collectable_amount: 1200,
    },
  ],
});

console.log(response);
// {
//   error: false,
//   message: "Orders queued for processing",
//   data: null
// }
```

---

### `getOrderDetails(consignmentId)`

Fetches current status and full details of an order.

| Parameter        | Type     | Required |
|------------------|----------|----------|
| `consignmentId`  | `string` | ✅        |

```typescript
const response = await carrybee.getOrderDetails("CB2501XXXXXXX");

console.log(response);
// {
//   transfer_status: "in_review",
//   store_id: "STORE-1",
//   consignment_id: "CB2501XXXXXXX",
//   merchant_order_id: "ORD-001",
//   recipient_name: "Rahim Uddin",
//   recipient_phone: "01700000000",
//   recipient_secondary_phone: "",
//   recipient_address: "House 5, Road 2, Mirpur 10, Dhaka",
//   collectable_amount: "850",
//   collected_amount: "0",
//   cod_fee: 42,
//   delivery_fee: "80",
//   attempt: 0,
//   reason: "",
//   invoice_id: "INV-001",
//   payment_status: "unpaid",
//   updated_at: "2024-01-15T10:30:00.000000Z"
// }
```

---

### `cancelOrder(consignmentId, cancellationReason)`

Cancels a pending order.

| Parameter             | Type     | Required |
|-----------------------|----------|----------|
| `consignmentId`       | `string` | ✅        |
| `cancellationReason`  | `string` | ✅        |

```typescript
const response = await carrybee.cancelOrder(
  "CB2501XXXXXXX",
  "Customer changed their mind"
);

console.log(response);
// {
//   error: false,
//   message: "Order cancelled successfully",
//   data: null
// }
```

---

### `getCities()`

Returns all available cities.

```typescript
const cities = await carrybee.getCities();

console.log(cities);
// [
//   { id: 1, name: "Dhaka" },
//   { id: 2, name: "Chattogram" },
//   { id: 3, name: "Sylhet" },
//   ...
// ]
```

---

### `getZones(cityId)`

Returns all zones under a given city.

| Parameter  | Type     | Required |
|------------|----------|----------|
| `cityId`   | `number` | ✅        |

```typescript
const zones = await carrybee.getZones(1); // Dhaka

console.log(zones);
// [
//   { id: 10, name: "Mirpur", city_id: 1 },
//   { id: 11, name: "Gulshan", city_id: 1 },
//   ...
// ]
```

---

### `getAreas(cityId, zoneId)`

Returns all areas under a given city and zone.

| Parameter  | Type     | Required |
|------------|----------|----------|
| `cityId`   | `number` | ✅        |
| `zoneId`   | `number` | ✅        |

```typescript
const areas = await carrybee.getAreas(1, 10); // Dhaka → Mirpur

console.log(areas);
// [
//   { id: 100, name: "Mirpur-1", zone_id: 10 },
//   { id: 101, name: "Mirpur-10", zone_id: 10 },
//   ...
// ]
```

---

### `searchAreas(search)`

Searches areas by name keyword. Useful for autocomplete.

| Parameter  | Type     | Required |
|------------|----------|----------|
| `search`   | `string` | ✅        |

```typescript
const results = await carrybee.searchAreas("Mirpur");

console.log(results);
// [
//   { city_id: 1, city_name: "Dhaka", zone_id: 10, zone_name: "Mirpur", area_id: 100, area_name: "Mirpur-1" },
//   { city_id: 1, city_name: "Dhaka", zone_id: 10, zone_name: "Mirpur", area_id: 101, area_name: "Mirpur-10" },
//   ...
// ]
```

---

### `getAddressDetails(query)`

Returns the matching city and zone IDs for a free-text address string.

| Parameter  | Type     | Required |
|------------|----------|----------|
| `query`    | `string` | ✅        |

```typescript
const details = await carrybee.getAddressDetails("House 5, Road 2, Mirpur 10, Dhaka");

console.log(details);
// {
//   city_id: 1,
//   zone_id: 10
// }
```

---

### `createStore(storeData)`

Creates a new pickup/return store for your merchant account.

| Field                             | Type     | Required |
|-----------------------------------|----------|----------|
| `name`                            | `string` | ✅        |
| `contact_person_name`             | `string` | ✅        |
| `contact_person_number`           | `string` | ✅        |
| `address`                         | `string` | ✅        |
| `city_id`                         | `number` | ✅        |
| `zone_id`                         | `number` | ✅        |
| `area_id`                         | `number` | ✅        |
| `contact_person_secondary_number` | `string` | ❌        |
| `lat`                             | `number` | ❌        |
| `lng`                             | `number` | ❌        |

```typescript
const response = await carrybee.createStore({
  name: "Main Warehouse",
  contact_person_name: "Rahim Uddin",
  contact_person_number: "01700000000",
  address: "House 5, Road 2, Mirpur 10, Dhaka",
  city_id: 1,
  zone_id: 10,
  area_id: 100,
});

console.log(response);
// {
//   error: false,
//   message: "Store created successfully",
//   data: null
// }
```

---

### `getStores()`

Returns all stores registered under your merchant account.

```typescript
const stores = await carrybee.getStores();

console.log(stores);
// [
//   {
//     id: "STORE-1",
//     name: "Main Warehouse",
//     contact_person_name: "Rahim Uddin",
//     contact_person_number: "01700000000",
//     address: "House 5, Road 2, Mirpur 10, Dhaka",
//     city_id: 1,
//     zone_id: 10,
//     area_id: 100,
//     is_active: true,
//     is_approved: true,
//     is_default_pickup_store: true,
//     is_default_return_store: false,
//     pending_count: 3
//   }
// ]
```

---

### `createReversePickup(pickupData)`

Creates a reverse pickup request to collect a parcel from a customer.

| Field                     | Type     | Required |
|---------------------------|----------|----------|
| `store_id`                | `string` | ✅        |
| `product_type`            | `number` | ✅        |
| `customer_phone`          | `string` | ✅        |
| `customer_name`           | `string` | ✅        |
| `customer_address`        | `string` | ✅        |
| `city_id`                 | `number` | ✅        |
| `zone_id`                 | `number` | ✅        |
| `item_weight`             | `number` | ✅        |
| `merchant_order_id`       | `string` | ❌        |
| `customer_secondary_phone`| `string` | ❌        |
| `area_id`                 | `number` | ❌        |
| `item_quantity`           | `number` | ❌        |
| `product_value`           | `number` | ❌        |
| `product_description`     | `string` | ❌        |
| `special_instruction`     | `string` | ❌        |

```typescript
const response = await carrybee.createReversePickup({
  store_id: "STORE-1",
  product_type: 1,
  customer_phone: "01700000000",
  customer_name: "Rahim Uddin",
  customer_address: "House 5, Road 2, Mirpur 10, Dhaka",
  city_id: 1,
  zone_id: 10,
  item_weight: 500,
});

console.log(response);
// {
//   consignment_id: "CB-RP-001",
//   store_id: "STORE-1",
//   merchant_order_id: "",
//   delivery_fee: "80"
// }
```

---

### `createReversePickupFromOrder(consignmentId, pickupData?)`

Creates a reverse pickup linked to an existing order consignment.

| Parameter        | Type                            | Required |
|------------------|---------------------------------|----------|
| `consignmentId`  | `string`                        | ✅        |
| `pickupData`     | `Partial<CarrybeeReversePickup>` | ❌        |

```typescript
const response = await carrybee.createReversePickupFromOrder("CB2501XXXXXXX");

console.log(response);
// {
//   consignment_id: "CB-RP-002",
//   store_id: "STORE-1",
//   merchant_order_id: "",
//   delivery_fee: "80"
// }
```

---

### `createExchange(consignmentId, exchangeData)`

Creates an exchange request for an existing order.

| Parameter        | Type     | Required |
|------------------|----------|----------|
| `consignmentId`  | `string` | ✅        |

| Field                 | Type     | Required |
|-----------------------|----------|----------|
| `merchant_order_id`   | `string` | ❌        |
| `collectable_amount`  | `number` | ❌        |
| `item_quantity`       | `number` | ❌        |
| `item_weight`         | `number` | ❌        |
| `product_description` | `string` | ❌        |
| `special_instruction` | `string` | ❌        |

```typescript
const response = await carrybee.createExchange("CB2501XXXXXXX", {
  collectable_amount: 400,
  item_weight: 300,
  product_description: "Exchange item",
});

console.log(response);
// {
//   order: {
//     consignment_id: "CB-EX-001",
//     store_id: "STORE-1",
//     merchant_order_id: "MO-002",
//     collectable_amount: "400",
//     cod_fee: 20,
//     delivery_fee: "80"
//   }
// }
```

---

## Error Handling

All methods throw an `Error` on API failure. Wrap calls in `try/catch`:

```typescript
try {
  const order = await carrybee.createOrder({ ... });
} catch (error) {
  console.error(error.message);
  // "Carrybee API error 422: {"message":"Validation failed"}"
}
```


## Webhooks

Enable by passing `webhook_secret` in the CarryBee config:

```typescript
const hub = new CourierHub({
  carrybee: {
    clientId: "...",
    clientSecret: "...",
    clientContext: "...",
    webhook_secret: "your_webhook_secret",
  },
});
```

Verification: CarryBee sends the secret in the `X-Carrybee-Webhook-Signature` header.

```typescript
app.post("/api/webhooks/carrybee", async (req, res) => {
  try {
    const payload = hub.Carrybee.update(req.body, req.headers);
    console.log(payload.event, payload.consignment_id);
    res.sendStatus(200);
  } catch (error) {
    res.status(401).json({ error: (error as Error).message });
  }
});
```

Returned payload type. `event`, `store_id`, `consignment_id`, `merchant_order_id`, and `timestamptz` are always present; the rest appear per event:

```typescript
{
  event: "order.delivered",
  store_id: "9922",
  consignment_id: "F1008BB2A9R",
  merchant_order_id: "ORD-001",
  timestamptz: "2025-03-02T12:45:30+06:00",
  collectable_amount?: number,
  cod_fee?: number,
  delivery_fee?: number,
  position?: number,
  reason?: string,
  attempt?: number,
  agent_name?: string,
  agent_phone?: string,
  collected_amount?: number,
  remarks?: string,
  invoice_id?: string
}
```

Event values include `order.created`, `order.picked`, `order.in-transit`, `order.delivered`, `order.partial-delivery`, `order.returned-to-merchant`, `order.paid`, `order.exchange`, and other lifecycle steps.

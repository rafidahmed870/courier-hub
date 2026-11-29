# Paperfly Provider Guide

## Setup

### Using `CourierHub` (Recommended)

```typescript
import { CourierHub } from "courier-hub";

const hub = new CourierHub({
  paperfly: {
    username: "your_username",
    password: "your_password",
    apiKey: "your_api_key",
    // base_url is optional, defaults to https://api.paperfly.com.bd
  },
});

const paperfly = hub.Paperfly;
```

### Using `Paperfly` directly

```typescript
import { Paperfly } from "courier-hub/providers";

const paperfly = new Paperfly({
  username: "your_username",
  password: "your_password",
  apiKey: "your_api_key",
});
```

---

## Methods

### `createOrder(data)`

Creates a new delivery order.

| Field                      | Type     | Required |
|----------------------------|----------|----------|
| `merchantOrderReference`   | `string` | ✅        |
| `storeName`                | `string` | ✅        |
| `productBrief`             | `string` | ✅        |
| `packagePrice`             | `string` | ✅        |
| `max_weight`               | `string` | ✅        |
| `customerName`             | `string` | ✅        |
| `customerAddress`          | `string` | ✅        |
| `customerPhone`            | `string` | ✅        |
| `orderType`                | `string` | ❌        |
| `exchangeDescription`      | `string` | ❌        |
| `exchangePrice`            | `string` | ❌        |
| `exchangeWeight`           | `string` | ❌        |

```typescript
const response = await paperfly.createOrder({
  merchantOrderReference: "ORD-001",
  storeName: "My Store",
  productBrief: "T-shirt",
  packagePrice: "850",
  max_weight: "1",
  customerName: "Rahim Uddin",
  customerAddress: "House 5, Road 2, Mirpur 10, Dhaka",
  customerPhone: "01700000000",
});

console.log(response);
// {
//   success: {
//     message: "Order created successfully",
//     tracking_number: "PF2501XXXXXXX",
//     tracking_barcode: "PF2501XXXXXXX"
//   },
//   response_code: 200
// }
```

For an exchange order, pass the optional exchange fields:

```typescript
const response = await paperfly.createOrder({
  merchantOrderReference: "ORD-002",
  storeName: "My Store",
  productBrief: "Shoes",
  packagePrice: "1200",
  max_weight: "1.5",
  customerName: "Nasrin Akter",
  customerAddress: "Zindabazar, Sylhet",
  customerPhone: "01922222222",
  orderType: "exchange",
  exchangeDescription: "Wrong size received",
  exchangePrice: "1200",
  exchangeWeight: "1.5",
});
```

---

### `trackOrder(referenceNumber)`

Returns the full tracking timeline for an order.

| Parameter          | Type     | Required |
|--------------------|----------|----------|
| `referenceNumber`  | `string` | ✅        |

```typescript
const response = await paperfly.trackOrder("PF2501XXXXXXX");

console.log(response);
// {
//   success: {
//     message: "Tracking found",
//     trackingStatus: [
//       {
//         invNum: "PF2501XXXXXXX",
//         receivedAmount: "850",
//         Pick: "1",
//         PickTime: "2024-01-16 09:00:00",
//         inTransit: "1",
//         inTransitTime: "2024-01-16 14:00:00",
//         ReceivedAtPoint: "0",
//         ReceivedAtPointTime: "",
//         PickedForDelivery: "0",
//         PickedForDeliveryTime: "",
//         Delivered: "0",
//         DeliveredTime: "",
//         Returned: "0",
//         ReturnedTime: "",
//         Partial: "0",
//         PartialTime: "",
//         onHoldSchedule: "0",
//         close: "0",
//         closeTime: ""
//       }
//     ]
//   },
//   response_code: 200
// }
```

**Tracking status fields explained:**

| Field                 | Meaning                              |
|-----------------------|--------------------------------------|
| `Pick`                | `"1"` = picked up from merchant      |
| `inTransit`           | `"1"` = parcel is in transit         |
| `ReceivedAtPoint`     | `"1"` = arrived at delivery point    |
| `PickedForDelivery`   | `"1"` = out for delivery             |
| `Delivered`           | `"1"` = delivered to customer        |
| `Returned`            | `"1"` = returned to merchant         |
| `Partial`             | `"1"` = partially delivered          |
| `close`               | `"1"` = case closed                  |

---

### `cancelOrder(orderId)`

Cancels an order that has not yet been picked up.

| Parameter   | Type     | Required |
|-------------|----------|----------|
| `orderId`   | `string` | ✅        |

```typescript
const response = await paperfly.cancelOrder("PF2501XXXXXXX");

console.log(response);
// {
//   success: {
//     message: "Order cancelled successfully",
//     response_code: 200
//   }
// }
```

---

## Error Handling

All methods throw an `Error` on API failure. Wrap calls in `try/catch`:

```typescript
try {
  const order = await paperfly.createOrder({ ... });
} catch (error) {
  console.error(error.message);
  // "Paperfly API error 401: Unauthorized"
}
```

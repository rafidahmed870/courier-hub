# eCourier Provider Guide

## Setup

### Using `CourierHub` (Recommended)

```typescript
import { CourierHub } from "courier-hub";

const hub = new CourierHub({
  ecourier: {
    apiKey: "your_api_key",
    apiSecret: "your_api_secret",
    userId: "your_user_id",
    // base_url is optional, defaults to https://backoffice.ecourier.com.bd/api
  },
});

const ecourier = hub.ECourier;
```

### Using `ECourier` directly

```typescript
import { ECourier } from "courier-hub/providers";

const ecourier = new ECourier({
  apiKey: "your_api_key",
  apiSecret: "your_api_secret",
  userId: "your_user_id",
});
```

---

## Methods

### `createOrder(data)`

Creates a new delivery order.

| Field                      | Type     | Required |
|----------------------------|----------|----------|
| `recipient_name`           | `string` | ✅        |
| `recipient_mobile`         | `string` | ✅        |
| `recipient_city`           | `string` | ✅        |
| `recipient_thana`          | `string` | ✅        |
| `recipient_area`           | `string` | ✅        |
| `recipient_address`        | `string` | ✅        |
| `package_code`             | `string` | ✅        |
| `product_price`            | `number` | ✅        |
| `payment_method`           | `string` | ✅        |
| `recipient_zip`            | `string` | ✅        |
| `parcel_type`              | `string` | ❌        |
| `requested_delivery_time`  | `string` | ❌        |
| `product_id`               | `string` | ❌        |
| `pick_address`             | `string` | ❌        |
| `pick_hub`                 | `number` | ❌        |
| `comments`                 | `string` | ❌        |
| `number_of_item`           | `number` | ❌        |
| `actual_product_price`     | `number` | ❌        |
| `special_instruction`      | `string` | ❌        |
| `pgwid`                    | `string` | ❌        |
| `pgwtxn_id`                | `string` | ❌        |

```typescript
const response = await ecourier.createOrder({
  recipient_name: "Rahim Uddin",
  recipient_mobile: "01700000000",
  recipient_city: "Dhaka",
  recipient_thana: "Mohammadpur",
  recipient_area: "Mohammadpur",
  recipient_address: "House 5, Road 2, Mirpur 10, Dhaka",
  package_code: "STD",
  product_price: 850,
  payment_method: "COD",
  recipient_zip: "1207",
});

console.log(response);
// {
//   errors: [],
//   response_code: 200,
//   message: "Order placed successfully",
//   ID: "EC2501XXXXXXX"
// }
```

---

### `trackOrder(productId?, ecr?)`

Tracks an order by product ID or ECR number. At least one must be provided.

| Parameter   | Type     | Required |
|-------------|----------|----------|
| `productId` | `string` | ❌        |
| `ecr`       | `string` | ❌        |

```typescript
// Track by product ID
const response = await ecourier.trackOrder("EC2501XXXXXXX");

// Track by ECR
const response = await ecourier.trackOrder(undefined, "ECR-001");

// Track by both
const response = await ecourier.trackOrder("EC2501XXXXXXX", "ECR-001");

console.log(response);
// {
//   response_code: 200,
//   message: "Tracking data found",
//   query_data: [
//     {
//       status: [["2024-01-16 09:00", "Picked"], ["2024-01-17 14:00", "Delivered"]],
//       REFID: "EC2501XXXXXXX",
//       company: "eCourier",
//       product_id: "EC2501XXXXXXX",
//       r_name: "Rahim Uddin",
//       r_mobile: "01700000000",
//       r_address: "House 5, Road 2, Mirpur 10, Dhaka",
//       r_area: "Mohammadpur",
//       r_type: "COD",
//       r_time: "2 Days",
//       agent: "Hasan",
//       paymentmethod: "COD",
//       paymentclear: "Yes",
//       r_timing: "regular",
//       r_coverage: "inside_dhaka",
//       r_weight: "1 kg",
//       product_price: "850",
//       shipping_price: "60",
//       cod: 850
//     }
//   ]
// }
```

---

### `cancelOrder(tracking, comment)`

Cancels an order.

| Parameter   | Type     | Required |
|-------------|----------|----------|
| `tracking`  | `string` | ✅        |
| `comment`   | `string` | ✅        |

```typescript
const response = await ecourier.cancelOrder(
  "EC2501XXXXXXX",
  "Customer changed their mind"
);

console.log(response);
// {
//   success: "true",
//   message: "Order cancelled successfully"
// }
```

---

### `getPackages()`

Returns all available delivery packages with their codes, charges, and coverage.

```typescript
const packages = await ecourier.getPackages();

console.log(packages);
// [
//   {
//     package_name: "Standard Delivery",
//     package_code: "STD",
//     shipping_charge: "60",
//     weight: "1",
//     delivery_time: "2",
//     coverage_id: "1",
//     coverage: "Inside Dhaka"
//   },
//   {
//     package_name: "Outside Dhaka",
//     package_code: "OSD",
//     shipping_charge: "120",
//     weight: "1",
//     delivery_time: "4",
//     coverage_id: "2",
//     coverage: "Outside Dhaka"
//   }
// ]
```

---

### `fraudCheck(number)`

Checks whether a customer phone number has a fraud history.

| Parameter  | Type     | Required |
|------------|----------|----------|
| `number`   | `string` | ✅        |

```typescript
const response = await ecourier.fraudCheck("01700000000");

console.log(response);
// {
//   success: true,
//   response_code: 200,
//   customer_status: "good",
//   message: ["No fraud history found"]
// }
```

---

### `getCities()`

Returns all available cities.

```typescript
const cities = await ecourier.getCities();

console.log(cities);
// [
//   { name: "Dhaka", value: "dhaka" },
//   { name: "Chattogram", value: "chattogram" },
//   ...
// ]
```

---

### `getThanas(city)`

Returns all thanas (sub-districts) under a given city.

| Parameter  | Type     | Required |
|------------|----------|----------|
| `city`     | `string` | ✅        |

```typescript
const thanas = await ecourier.getThanas("Dhaka");

console.log(thanas);
// [
//   { name: "Mohammadpur", value: "mohammadpur" },
//   { name: "Mirpur", value: "mirpur" },
//   ...
// ]
```

---

### `getAreas(postcode)`

Returns all areas matching a given postcode.

| Parameter   | Type     | Required |
|-------------|----------|----------|
| `postcode`  | `string` | ✅        |

```typescript
const areas = await ecourier.getAreas("1207");

console.log(areas);
// [
//   { name: "Mohammadpur", value: "1207" },
//   ...
// ]
```

---

### `getBranches()`

Returns all eCourier branch offices.

```typescript
const branches = await ecourier.getBranches();

console.log(branches);
// [
//   { name: "Dhaka Main Branch", value: 1 },
//   { name: "Uttara Branch", value: 2 },
//   ...
// ]
```

---

### `getPaymentStatus(tracking)`

Checks whether the COD payment for an order has been cleared.

| Parameter   | Type     | Required |
|-------------|----------|----------|
| `tracking`  | `string` | ✅        |

```typescript
const response = await ecourier.getPaymentStatus("EC2501XXXXXXX");

console.log(response);
// {
//   success: true,
//   message: "Payment has been cleared"
// }
```

---

### `trackChild(productId?, ecr?)`

Tracks a child/sub-parcel of a split order. Same signature as `trackOrder`.

```typescript
const response = await ecourier.trackChild("EC2501XXXXXXX-C1");

console.log(response);
// {
//   response_code: 200,
//   message: "Tracking data found",
//   query_data: [ ... ]
// }
```

---

### `cancelChildOrder(tracking, comment)`

Cancels a child/sub-parcel of a split order. Same signature as `cancelOrder`.

```typescript
const response = await ecourier.cancelChildOrder(
  "EC2501XXXXXXX-C1",
  "Duplicate shipment"
);

console.log(response);
// {
//   success: "true",
//   message: "Child order cancelled successfully"
// }
```

---

## Error Handling

All methods throw an `Error` on API failure. Wrap calls in `try/catch`:

```typescript
try {
  const order = await ecourier.createOrder({ ... });
} catch (error) {
  console.error(error.message);
  // "eCourier API error 422: {"message":"Validation failed"}"
}
```


## Webhooks

eCourier does not expose a webhook callback API. To keep parcel state current, poll the tracking and payment endpoints instead:

```typescript
setInterval(async () => {
  const tracking = await ecourier.trackOrder("EC2501XXXXXXX");
  const payment = await ecourier.getPaymentStatus("EC2501XXXXXXX");
  // persist changes
}, 60_000);
```

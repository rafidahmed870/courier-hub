# courier-hub

One SDK for every courier in Bangladesh.

`courier-hub` gives you a single, type-safe API for creating orders, tracking parcels, and cancelling shipments — across Pathao, Steadfast, RedX, CarryBee, Paperfly, and eCourier. Write it once. Ship everywhere.

<img width="2129" height="739" alt="courier-hub-v4" src="https://github.com/user-attachments/assets/96a0438f-8136-4c89-9546-9b5197007666" />


<div align="center">
  <a href="https://www.npmjs.com/package/courier-hub"><img src="https://img.shields.io/npm/v/courier-hub.svg" alt="npm version" /></a> <a href="https://www.npmjs.com/package/courier-hub"><img src="https://img.shields.io/npm/dm/courier-hub.svg" alt="npm downloads" /></a>  <a href="https://github.com/rafidahmed870/courier-hub/blob/main/LICENSE"><img src="https://img.shields.io/npm/l/courier-hub.svg" alt="license" /></a> <a href="https://nodejs.org"><img src="https://img.shields.io/node/v/courier-hub.svg" alt="node version" /></a>
</div>

## Install

```bash
npm install courier-hub
```

## Providers

| Provider | Config Key | Docs | Webhook | Methods |
|----------|------------|------|---------|---------|
| **Steadfast** | `steadfast` | [Steadfast.md](./docs/Steadfast.md) | ✅ | `createOrder` · `createBulkOrders` · `statusByConsignmentId` · `statusByInvoice` · `statusByTrackingCode` · `trackingsByInvoice` · `getBalance` · `fraudCheck` · `update` |
| **Pathao** | `pathao` | [Pathao.md](./docs/Pathao.md) | ✅ | `createOrder` · `createBulkOrder` · `getOrderInfo` · `cancelOrder` · `getCities` · `getZones` · `getAreas` · `calculatePrice` · `getToken` · `update` · `updateWithSignature` |
| **RedX** | `redx` | [RedX.md](./docs/RedX.md) | ✅ | `createParcel` · `updateParcel` · `trackParcel` · `parcelInfo` · `getAreas` · `getAreasByPostCode` · `getAreasByDistrict` · `createPickupStore` · `getPickupStores` · `pickupStoreDetails` · `calculateCharge` · `update` |
| **CarryBee** | `carrybee` | [Carrybee.md](./docs/Carrybee.md) | ✅ | `createOrder` · `createBulkOrder` · `getOrderDetails` · `cancelOrder` · `getCities` · `getZones` · `getAreas` · `searchAreas` · `getAddressDetails` · `createStore` · `getStores` · `createReversePickup` · `createReversePickupFromOrder` · `createExchange` · `update` |
| **Paperfly** | `paperfly` | [Paperfly.md](./docs/Paperfly.md) | ✅ | `createOrder` · `trackOrder` · `cancelOrder` · `update` |
| **eCourier** | `ecourier` | [eCourier.md](./docs/eCourier.md) | ❌ | `createOrder` · `trackOrder` · `cancelOrder` · `getPackages` · `fraudCheck` · `getCities` · `getThanas` · `getAreas` · `getBranches` · `getPaymentStatus` · `trackChild` · `cancelChildOrder` |

## Quick start

Create one client and configure only the providers you need:

```ts
import { CourierHub } from "courier-hub";

const hub = new CourierHub({
  steadfast: { api_key: "...", secret_key: "..." },
  pathao: {
    client_id: "...",
    client_secret: "...",
    username: "...",
    password: "...",
    store_id: 12345,
  },
  redx: { api_token: "..." },
  carrybee: {
    clientId: "...",
    clientSecret: "...",
    clientContext: "...",
  },
  paperfly: { username: "...", password: "...", apiKey: "..." },
  ecourier: { apiKey: "...", apiSecret: "...", userId: "..." },
});
```

Access any provider through the hub:

```ts
// Steadfast
const order = await hub.Steadfast.createOrder({
  invoice: "INV-1001",
  recipient_name: "Rahim Uddin",
  recipient_phone: "01700000000",
  recipient_address: "Mirpur, Dhaka",
  cod_amount: "1200",
});
console.log(order.consignment.tracking_code);

// Pathao
const cities = await hub.Pathao.getCities();

// RedX
const parcel = await hub.Redx.createParcel({ ... });
console.log(parcel.tracking_id);

// CarryBee
const cbOrder = await hub.Carrybee.createOrder({ ... });
console.log(cbOrder.order.consignment_id);

// Paperfly
const pfOrder = await hub.Paperfly.createOrder({ ... });
console.log(pfOrder.success.tracking_number);

// eCourier
const ecOrder = await hub.ECourier.createOrder({ ... });
console.log(ecOrder.ID);
```

Only the providers you configure are available. Calling an unconfigured one throws a clear error:

```
Error: Steadfast provider is not configured. Pass `steadfast` in the CourierHub config.
```

## Single provider

Don't need the hub? Import a provider on its own:

```ts
import { Steadfast } from "courier-hub/providers";

const steadfast = new Steadfast({ api_key: "...", secret_key: "..." });
await steadfast.getBalance();
```

```ts
import { Carrybee } from "courier-hub/providers";

const carrybee = new Carrybee({
  clientId: "...",
  clientSecret: "...",
  clientContext: "...",
});

const zones = await carrybee.getZones(1);
```

```ts
import { ECourier } from "courier-hub/providers";

const ecourier = new ECourier({ apiKey: "...", apiSecret: "...", userId: "..." });
const packages = await ecourier.getPackages();
```

## Webhooks

Catch courier status callbacks with one method: `update(body, headers)`. It verifies the request, parses the payload, and returns it fully typed. Webhooks live on each provider — configure the secret alongside the provider credentials, so they work through `CourierHub` and standalone providers alike.

```ts
const hub = new CourierHub({
  steadfast: {
    api_key: "...",
    secret_key: "...",
    webhook_secret: "your_webhook_secret",
  },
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

Mount one route per courier and call `update()`:

```ts
app.post("/api/webhooks/steadfast", (req, res) => {
  try {
    const payload = hub.Steadfast.update(req.body, req.headers);
    console.log(payload.notification_type, payload.consignment_id);
    res.sendStatus(200);
  } catch (error) {
    res.status(401).json({ error: (error as Error).message });
  }
});
```

Every provider that supports webhooks exposes the same `update(body, headers)` signature. Verification happens automatically before parsing:

| Provider | Config field | Verification |
|----------|--------------|--------------|
| Steadfast | `webhook_secret` | `Authorization: Bearer <secret>` header |
| Pathao | `integration_secret` | `X-Pathao-Merchant-Webhook-Integration-Secret` header, plus HMAC-SHA256 via `updateWithSignature()` |
| RedX | `webhook_token` | `API-ACCESS-TOKEN` header |
| CarryBee | `webhook_secret` | `X-Carrybee-Webhook-Signature` header |
| Paperfly | `webhook_secret` | `X-Paperfly-Webhook-Secret` header |

eCourier does not offer a webhook API; poll its tracking and payment endpoints instead.

## Error handling

All methods throw an `Error` on API failure. Wrap calls in `try/catch`:

```ts
try {
  const order = await hub.Steadfast.createOrder({ ... });
} catch (error) {
  console.error(error.message);
  // "Steadfast API error 422: {"errors":{"invoice":["already taken"]}}"
}
```

## License

This project is licensed under the [MIT License.](./LICENSE)

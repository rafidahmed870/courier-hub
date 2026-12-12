import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";

import Carrybee from "../src/providers/carrybee";
import Paperfly from "../src/providers/paperfly";
import Pathao from "../src/providers/pathao";
import Redx from "../src/providers/redx";
import Steadfast from "../src/providers/steadfast";

const steadfastConfig = {
  api_key: "test-key",
  secret_key: "test-secret",
  webhook_secret: "wh-secret",
};

const pathaoConfig = {
  client_id: "id",
  client_secret: "secret",
  username: "user",
  password: "pass",
  store_id: 1,
  integration_secret: "integration-secret",
};

const redxConfig = { api_token: "token", webhook_token: "wh-token" };

const carrybeeConfig = {
  clientId: "id",
  clientSecret: "secret",
  clientContext: "context",
  webhook_secret: "wh-secret",
};

const paperflyConfig = {
  username: "user",
  password: "pass",
  apiKey: "key",
  webhook_secret: "wh-secret",
};

const steadfastPayload = {
  notification_type: "delivery_status",
  consignment_id: 12345,
  invoice: "INV-67890",
  cod_amount: 1500,
  status: "delivered",
  delivery_charge: 100,
  tracking_message: "Your package has been delivered successfully.",
  updated_at: "2025-03-02 12:45:30",
};

const pathaoPayload = {
  event: "order.delivered",
  consignment_id: "DL121224VS8TTJ",
  merchant_order_id: "TS-123",
  store_id: 130820,
  updated_at: "2024-12-27 23:53:23",
  timestamp: "2024-12-27T17:53:23+00:00",
  collected_amount: 60,
};

const redxPayload = {
  tracking_number: "21A427TU4BN3R",
  timestamp: "2025-03-02T12:45:30.000Z",
  status: "delivered",
  message_en: "Package is delivered successfully",
  message_bn: "পার্সেলটি সফলভাবে ডেলিভারি করা হয়েছে",
  invoice_number: "INV-67890",
  delivery_type: "regular",
};

const carrybeePayload = {
  event: "order.delivered",
  store_id: "9922",
  consignment_id: "F1008BB2A9R",
  merchant_order_id: "ORD-001",
  timestamptz: "2025-03-02T12:45:30+06:00",
  collected_amount: 850,
};

const paperflyPayload = {
  event: "parcel.delivered",
  timestamp: "2025-03-02T12:45:30Z",
  data: {
    order_number: "PF-001",
    merchant_order_reference: "order-1234",
    collected_amount: 1500,
  },
};

describe("Steadfast webhooks", () => {
  it("returns the parsed payload when the bearer secret matches", () => {
    const client = new Steadfast(steadfastConfig);

    const result = client.update(steadfastPayload, {
      Authorization: "Bearer wh-secret",
    });

    expect(result).toEqual(steadfastPayload);
    expect(result.notification_type).toBe("delivery_status");
  });

  it("accepts a raw JSON string body", () => {
    const client = new Steadfast(steadfastConfig);

    const result = client.update(JSON.stringify(steadfastPayload), {
      authorization: "Bearer wh-secret",
    });

    expect(result.consignment_id).toBe(12345);
  });

  it("throws when the webhook secret is not configured", () => {
    const client = new Steadfast({ api_key: "k", secret_key: "s" });

    expect(() =>
      client.update(steadfastPayload, { Authorization: "Bearer wh-secret" }),
    ).toThrow(
      "Steadfast webhook secret is not configured. Pass `webhook_secret` in the Steadfast config.",
    );
  });

  it("throws when the Authorization header is missing", () => {
    const client = new Steadfast(steadfastConfig);

    expect(() => client.update(steadfastPayload, {})).toThrow(
      "Steadfast webhook verification failed: missing Authorization header",
    );
  });

  it("throws when the bearer token does not match", () => {
    const client = new Steadfast(steadfastConfig);

    expect(() =>
      client.update(steadfastPayload, { Authorization: "Bearer wrong" }),
    ).toThrow("Steadfast webhook verification failed: invalid API secret");
  });

  it("throws on an unknown notification type", () => {
    const client = new Steadfast(steadfastConfig);

    expect(() =>
      client.update(
        { ...steadfastPayload, notification_type: "random" },
        { Authorization: "Bearer wh-secret" },
      ),
    ).toThrow("unknown notification type: random");
  });
});

describe("Pathao webhooks", () => {
  it("returns the parsed payload when the integration secret matches", () => {
    const client = new Pathao(pathaoConfig);

    const result = client.update(pathaoPayload, {
      "X-Pathao-Merchant-Webhook-Integration-Secret": "integration-secret",
    });

    expect(result).toEqual(pathaoPayload);
    expect(result.event).toBe("order.delivered");
  });

  it("matches header names case-insensitively", () => {
    const client = new Pathao(pathaoConfig);

    const result = client.update(JSON.stringify(pathaoPayload), {
      "x-pathao-merchant-webhook-integration-secret": "integration-secret",
    });

    expect(result.merchant_order_id).toBe("TS-123");
  });

  it("throws when the integration secret is missing from headers", () => {
    const client = new Pathao(pathaoConfig);

    expect(() => client.update(pathaoPayload, {})).toThrow(
      "Pathao webhook verification failed: missing X-Pathao-Merchant-Webhook-Integration-Secret header",
    );
  });

  it("verifies HMAC signatures via updateWithSignature", () => {
    const client = new Pathao(pathaoConfig);
    const body = JSON.stringify(pathaoPayload);
    const signature = createHmac("sha256", "integration-secret")
      .update(body)
      .digest("hex");

    const result = client.updateWithSignature(body, {
      "X-PATHAO-Signature": signature,
    });

    expect(result.consignment_id).toBe("DL121224VS8TTJ");
  });

  it("throws when the HMAC signature is invalid", () => {
    const client = new Pathao(pathaoConfig);

    expect(() =>
      client.updateWithSignature(JSON.stringify(pathaoPayload), {
        "X-PATHAO-Signature": "deadbeef",
      }),
    ).toThrow("Pathao webhook verification failed: invalid signature");
  });

  it("throws when consignment_id is missing from the payload", () => {
    const client = new Pathao(pathaoConfig);

    expect(() =>
      client.update(
        { event: "order.created" },
        {
          "X-Pathao-Merchant-Webhook-Integration-Secret": "integration-secret",
        },
      ),
    ).toThrow("missing consignment_id field");
  });
});

describe("Redx webhooks", () => {
  it("returns the parsed payload when the access token matches", () => {
    const client = new Redx(redxConfig);

    const result = client.update(redxPayload, {
      "API-ACCESS-TOKEN": "wh-token",
    });

    expect(result).toEqual(redxPayload);
    expect(result.status).toBe("delivered");
  });

  it("accepts a bearer-prefixed token", () => {
    const client = new Redx(redxConfig);

    const result = client.update(JSON.stringify(redxPayload), {
      "api-access-token": "Bearer wh-token",
    });

    expect(result.tracking_number).toBe("21A427TU4BN3R");
  });

  it("throws when the webhook token is not configured", () => {
    const client = new Redx({ api_token: "token" });

    expect(() =>
      client.update(redxPayload, { "API-ACCESS-TOKEN": "wh-token" }),
    ).toThrow(
      "Redx webhook secret is not configured. Pass `webhook_token` in the Redx config.",
    );
  });

  it("throws on an unknown parcel status", () => {
    const client = new Redx(redxConfig);

    expect(() =>
      client.update(
        { ...redxPayload, status: "teleported" },
        { "API-ACCESS-TOKEN": "wh-token" },
      ),
    ).toThrow("unknown status: teleported");
  });

  it("throws when tracking_number is missing", () => {
    const client = new Redx(redxConfig);

    expect(() =>
      client.update(
        { status: "delivered" },
        { "API-ACCESS-TOKEN": "wh-token" },
      ),
    ).toThrow("missing tracking_number field");
  });
});

describe("Carrybee webhooks", () => {
  it("returns the parsed payload when the signature header matches", () => {
    const client = new Carrybee(carrybeeConfig);

    const result = client.update(carrybeePayload, {
      "X-Carrybee-Webhook-Signature": "wh-secret",
    });

    expect(result).toEqual(carrybeePayload);
    expect(result.event).toBe("order.delivered");
  });

  it("throws when the webhook secret is not configured", () => {
    const client = new Carrybee({
      clientId: "id",
      clientSecret: "secret",
      clientContext: "context",
    });

    expect(() =>
      client.update(carrybeePayload, {
        "X-Carrybee-Webhook-Signature": "wh-secret",
      }),
    ).toThrow(
      "Carrybee webhook secret is not configured. Pass `webhook_secret` in the Carrybee config.",
    );
  });

  it("throws when the signature header does not match", () => {
    const client = new Carrybee(carrybeeConfig);

    expect(() =>
      client.update(carrybeePayload, {
        "X-Carrybee-Webhook-Signature": "wrong",
      }),
    ).toThrow("Carrybee webhook verification failed: invalid secret");
  });

  it("throws when required payload fields are missing", () => {
    const client = new Carrybee(carrybeeConfig);

    expect(() =>
      client.update(
        { event: "order.delivered" },
        { "X-Carrybee-Webhook-Signature": "wh-secret" },
      ),
    ).toThrow("missing store_id field");

    expect(() =>
      client.update(
        { event: "order.delivered", store_id: "9922" },
        { "X-Carrybee-Webhook-Signature": "wh-secret" },
      ),
    ).toThrow("missing consignment_id field");
  });
});

describe("Paperfly webhooks", () => {
  it("returns the parsed payload when the secret header matches", () => {
    const client = new Paperfly(paperflyConfig);

    const result = client.update(paperflyPayload, {
      "X-Paperfly-Webhook-Secret": "wh-secret",
    });

    expect(result).toEqual(paperflyPayload);
    expect(result.data.order_number).toBe("PF-001");
  });

  it("throws when the webhook secret is not configured", () => {
    const client = new Paperfly({
      username: "user",
      password: "pass",
      apiKey: "key",
    });

    expect(() =>
      client.update(paperflyPayload, {
        "X-Paperfly-Webhook-Secret": "wh-secret",
      }),
    ).toThrow(
      "Paperfly webhook secret is not configured. Pass `webhook_secret` in the Paperfly config.",
    );
  });

  it("throws when the data field is missing from the payload", () => {
    const client = new Paperfly(paperflyConfig);

    expect(() =>
      client.update(
        { event: "parcel.delivered" },
        { "X-Paperfly-Webhook-Secret": "wh-secret" },
      ),
    ).toThrow("missing data field");
  });
});

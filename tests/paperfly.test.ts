import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Paperfly from "../src/providers/paperfly";

const BASE_URL = "https://api.paperfly.com.bd";
const config = {
  username: "test-user",
  password: "test-pass",
  apiKey: "test-key",
};

const createOrderPayload = {
  merchantOrderReference: "REF-001",
  storeName: "Test Store",
  productBrief: "Books",
  packagePrice: "500",
  max_weight: "1",
  customerName: "Rafid Ahmed",
  customerAddress: "House 1, Road 2, Dhaka",
  customerPhone: "01700000000",
};

const fetchMock = vi.fn();

function mockResponse(
  body: unknown,
  init: { ok?: boolean; status?: number } = {},
) {
  const { ok = true, status = 200 } = init;

  return {
    ok,
    status,
    json: vi.fn().mockResolvedValue(body),
    text: vi
      .fn()
      .mockResolvedValue(
        typeof body === "string" ? body : JSON.stringify(body),
      ),
  } as unknown as Response;
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Paperfly", () => {
  describe("constructor", () => {
    it("uses the production base url by default", async () => {
      fetchMock.mockResolvedValue(mockResponse({ response_code: 200 }));

      const client = new Paperfly(config);
      await client.createOrder(createOrderPayload);

      expect(fetchMock.mock.calls[0][0]).toBe(
        `${BASE_URL}/merchant/api/service/new_order_v2.php`,
      );
    });

    it("uses a custom base_url when provided", async () => {
      fetchMock.mockResolvedValue(mockResponse({ response_code: 200 }));

      const client = new Paperfly({
        ...config,
        base_url: "https://staging.paperfly.com.bd",
      });
      await client.createOrder(createOrderPayload);

      expect(fetchMock.mock.calls[0][0]).toBe(
        "https://staging.paperfly.com.bd/merchant/api/service/new_order_v2.php",
      );
    });

    it("strips trailing slashes from a custom base_url", async () => {
      fetchMock.mockResolvedValue(mockResponse({ response_code: 200 }));

      const client = new Paperfly({
        ...config,
        base_url: "https://staging.paperfly.com.bd///",
      });
      await client.createOrder(createOrderPayload);

      expect(fetchMock.mock.calls[0][0]).toBe(
        "https://staging.paperfly.com.bd/merchant/api/service/new_order_v2.php",
      );
    });
  });

  describe("headers", () => {
    it("sends Basic auth and paperflykey on every request", async () => {
      fetchMock.mockResolvedValue(mockResponse({ response_code: 200 }));

      const client = new Paperfly(config);
      await client.createOrder(createOrderPayload);

      const [, init] = fetchMock.mock.calls[0];
      const expectedAuth = `Basic ${btoa("test-user:test-pass")}`;

      expect(init.headers).toMatchObject({
        Authorization: expectedAuth,
        paperflykey: "test-key",
        "Content-Type": "application/json",
      });
    });

    it("encodes credentials correctly in the Authorization header", async () => {
      fetchMock.mockResolvedValue(mockResponse({ response_code: 200 }));

      const client = new Paperfly({
        username: "my:user",
        password: "p@ss:word",
        apiKey: "key",
      });
      await client.createOrder(createOrderPayload);

      const [, init] = fetchMock.mock.calls[0];
      expect(init.headers.Authorization).toBe(
        `Basic ${btoa("my:user:p@ss:word")}`,
      );
    });
  });

  describe("createOrder", () => {
    it("posts the payload and returns the parsed response", async () => {
      const response = {
        success: {
          message: "Order created",
          tracking_number: "PF-001",
          tracking_barcode: "BAR-001",
        },
        response_code: 200,
      };
      fetchMock.mockResolvedValue(mockResponse(response));

      const client = new Paperfly(config);
      const result = await client.createOrder(createOrderPayload);

      expect(result).toEqual(response);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/merchant/api/service/new_order_v2.php`);
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual(createOrderPayload);
    });

    it("forwards optional exchange fields", async () => {
      fetchMock.mockResolvedValue(
        mockResponse({
          success: {
            message: "ok",
            tracking_number: "T1",
            tracking_barcode: "B1",
          },
          response_code: 200,
        }),
      );

      const payload = {
        ...createOrderPayload,
        orderType: "exchange",
        exchangeDescription: "Defective item",
        exchangePrice: "200",
        exchangeWeight: "0.5",
      };

      const client = new Paperfly(config);
      await client.createOrder(payload);

      const [, init] = fetchMock.mock.calls[0];
      expect(JSON.parse(init.body)).toEqual(payload);
    });
  });

  describe("trackOrder", () => {
    it("posts the reference number and returns the tracking response", async () => {
      const response = {
        success: {
          message: "Tracking found",
          trackingStatus: [
            {
              invNum: "PF-001",
              receivedAmount: "500",
              Pick: null,
              PickTime: null,
              inTransit: "1",
              inTransitTime: "2024-01-02",
              ReceivedAtPoint: "0",
              ReceivedAtPointTime: "",
              PickedForDelivery: "0",
              PickedForDeliveryTime: "",
              Delivered: "0",
              DeliveredTime: "",
              Returned: "0",
              ReturnedTime: "",
              Partial: "0",
              PartialTime: "",
              onHoldSchedule: "0",
              close: "0",
              closeTime: "",
            },
          ],
        },
        response_code: 200,
      };
      fetchMock.mockResolvedValue(mockResponse(response));

      const client = new Paperfly(config);
      const result = await client.trackOrder("PF-001");

      expect(result).toEqual(response);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/API-Order-Tracking`);
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual({ ReferenceNumber: "PF-001" });
    });
  });

  describe("cancelOrder", () => {
    it("posts the order id and returns the cancel response", async () => {
      const response = {
        success: { message: "Order cancelled", response_code: 200 },
      };
      fetchMock.mockResolvedValue(mockResponse(response));

      const client = new Paperfly(config);
      const result = await client.cancelOrder("PF-001");

      expect(result).toEqual(response);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/api/v1/cancel-order`);
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual({ order_id: "PF-001" });
    });
  });

  describe("error handling", () => {
    it("throws with the status code and response body", async () => {
      fetchMock.mockResolvedValue(
        mockResponse("Unauthorized", { ok: false, status: 401 }),
      );

      const client = new Paperfly(config);

      await expect(client.createOrder(createOrderPayload)).rejects.toThrow(
        "Paperfly API error 401: Unauthorized",
      );
    });

    it("throws for failed tracking requests", async () => {
      fetchMock.mockResolvedValue(
        mockResponse('{"error":"not found"}', { ok: false, status: 404 }),
      );

      const client = new Paperfly(config);

      await expect(client.trackOrder("INVALID")).rejects.toThrow(
        'Paperfly API error 404: {"error":"not found"}',
      );
    });
  });
});

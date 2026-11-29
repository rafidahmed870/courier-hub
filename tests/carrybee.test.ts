import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Carrybee from "../src/providers/carrybee";

const BASE_URL = "https://developers.carrybee.com";
const config = {
  clientId: "test-id",
  clientSecret: "test-secret",
  clientContext: "test-context",
};

const createOrderPayload = {
  store_id: "STORE-1",
  delivery_type: 48,
  product_type: 1,
  recipient_phone: "01700000000",
  recipient_name: "Rafid Ahmed",
  recipient_address: "House 1, Road 2, Dhaka",
  item_weight: 500,
  collectable_amount: 1000,
};

const createStorePayload = {
  name: "Main Store",
  contact_person_name: "Rafid Ahmed",
  contact_person_number: "01700000000",
  address: "House 1, Road 2, Dhaka",
  city_id: 1,
  zone_id: 2,
  area_id: 3,
};

const reversePickupPayload = {
  store_id: "STORE-1",
  product_type: 1,
  customer_phone: "01700000000",
  customer_name: "Rafid Ahmed",
  customer_address: "House 1, Road 2, Dhaka",
  city_id: 1,
  zone_id: 2,
  item_weight: 500,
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

describe("Carrybee", () => {
  describe("constructor", () => {
    it("uses the production base url by default", async () => {
      fetchMock.mockResolvedValue(
        mockResponse({ error: false, message: "ok", data: { cities: [] } }),
      );

      const client = new Carrybee(config);
      await client.getCities();

      expect(fetchMock.mock.calls[0][0]).toBe(`${BASE_URL}/api/v2/cities`);
    });

    it("uses a custom base_url when provided", async () => {
      fetchMock.mockResolvedValue(
        mockResponse({ error: false, message: "ok", data: { cities: [] } }),
      );

      const client = new Carrybee({
        ...config,
        base_url: "https://sandbox.carrybee.com",
      });
      await client.getCities();

      expect(fetchMock.mock.calls[0][0]).toBe(
        "https://sandbox.carrybee.com/api/v2/cities",
      );
    });

    it("strips trailing slashes from a custom base_url", async () => {
      fetchMock.mockResolvedValue(
        mockResponse({ error: false, message: "ok", data: { cities: [] } }),
      );

      const client = new Carrybee({
        ...config,
        base_url: "https://sandbox.carrybee.com///",
      });
      await client.getCities();

      expect(fetchMock.mock.calls[0][0]).toBe(
        "https://sandbox.carrybee.com/api/v2/cities",
      );
    });
  });

  describe("headers", () => {
    it("sends client credentials on every request", async () => {
      fetchMock.mockResolvedValue(
        mockResponse({ error: false, message: "ok", data: { cities: [] } }),
      );

      const client = new Carrybee(config);
      await client.getCities();

      const [, init] = fetchMock.mock.calls[0];
      expect(init.headers).toMatchObject({
        "Client-ID": "test-id",
        "Client-Secret": "test-secret",
        "Client-Context": "test-context",
      });
    });
  });

  describe("createOrder", () => {
    it("posts the payload and unwraps the nested order object", async () => {
      const order = {
        consignment_id: "CB-001",
        store_id: "STORE-1",
        merchant_order_id: "MO-001",
        collectable_amount: "1000",
        cod_fee: 50,
        delivery_fee: "80",
      };
      fetchMock.mockResolvedValue(
        mockResponse({ error: false, message: "ok", data: { order } }),
      );

      const client = new Carrybee(config);
      const result = await client.createOrder(createOrderPayload);

      expect(result).toEqual({ order });
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/api/v2/orders`);
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual(createOrderPayload);
    });
  });

  describe("createBulkOrder", () => {
    it("sends the orders array directly to the bulk endpoint", async () => {
      fetchMock.mockResolvedValue(
        mockResponse({ error: false, message: "Queued", data: null }),
      );

      const client = new Carrybee(config);
      await client.createBulkOrder({ orders: [createOrderPayload] });

      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/api/v2/orders-bulk`);
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual([createOrderPayload]);
    });
  });

  describe("getOrderDetails", () => {
    it("calls the details endpoint and unwraps the data field", async () => {
      const details = {
        consignment_id: "CB-001",
        store_id: "STORE-1",
        merchant_order_id: "MO-001",
        transfer_status: "in_review",
        recipient_name: "Rafid Ahmed",
        recipient_phone: "01700000000",
        recipient_secondary_phone: "",
        recipient_address: "House 1, Road 2, Dhaka",
        collectable_amount: "1000",
        collected_amount: "0",
        cod_fee: 50,
        delivery_fee: "80",
        attempt: 0,
        reason: "",
        invoice_id: "INV-001",
        payment_status: "unpaid",
        updated_at: "2024-01-01T00:00:00Z",
      };
      fetchMock.mockResolvedValue(
        mockResponse({ error: false, message: "ok", data: details }),
      );

      const client = new Carrybee(config);
      const result = await client.getOrderDetails("CB-001");

      expect(result).toEqual(details);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/api/v2/orders/CB-001/details`);
      expect(init.method).toBeUndefined();
    });
  });

  describe("cancelOrder", () => {
    it("posts the cancellation reason and returns the response", async () => {
      const response = { error: false, message: "Cancelled", data: null };
      fetchMock.mockResolvedValue(mockResponse(response));

      const client = new Carrybee(config);
      const result = await client.cancelOrder("CB-001", "Customer request");

      expect(result).toEqual(response);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/api/v2/orders/CB-001/cancel`);
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual({
        cancellation_reason: "Customer request",
      });
    });
  });

  describe("location endpoints", () => {
    it("getCities unwraps the cities array", async () => {
      const cities = [{ id: 1, name: "Dhaka" }];
      fetchMock.mockResolvedValue(
        mockResponse({ error: false, message: "ok", data: { cities } }),
      );

      const client = new Carrybee(config);
      const result = await client.getCities();

      expect(result).toEqual(cities);
      expect(fetchMock.mock.calls[0][0]).toBe(`${BASE_URL}/api/v2/cities`);
    });

    it("getZones unwraps the zones array for a city", async () => {
      const zones = [{ id: 10, name: "Mirpur", city_id: 1 }];
      fetchMock.mockResolvedValue(
        mockResponse({ error: false, message: "ok", data: { zones } }),
      );

      const client = new Carrybee(config);
      const result = await client.getZones(1);

      expect(result).toEqual(zones);
      expect(fetchMock.mock.calls[0][0]).toBe(
        `${BASE_URL}/api/v2/cities/1/zones`,
      );
    });

    it("getAreas unwraps the areas array for a city and zone", async () => {
      const areas = [{ id: 100, name: "Mirpur-1", zone_id: 10 }];
      fetchMock.mockResolvedValue(
        mockResponse({ error: false, message: "ok", data: { areas } }),
      );

      const client = new Carrybee(config);
      const result = await client.getAreas(1, 10);

      expect(result).toEqual(areas);
      expect(fetchMock.mock.calls[0][0]).toBe(
        `${BASE_URL}/api/v2/cities/1/zones/10/areas`,
      );
    });

    it("searchAreas encodes the query and unwraps items", async () => {
      const items = [
        {
          city_id: 1,
          city_name: "Dhaka",
          zone_id: 10,
          zone_name: "Mirpur",
          area_id: 100,
          area_name: "Mirpur-1",
        },
      ];
      fetchMock.mockResolvedValue(
        mockResponse({ error: false, message: "ok", data: { items } }),
      );

      const client = new Carrybee(config);
      const result = await client.searchAreas("Mirpur");

      expect(result).toEqual(items);
      expect(fetchMock.mock.calls[0][0]).toBe(
        `${BASE_URL}/api/v2/area-suggestion?search=Mirpur`,
      );
    });

    it("getAddressDetails posts the query and unwraps data", async () => {
      const details = { city_id: 1, zone_id: 10 };
      fetchMock.mockResolvedValue(
        mockResponse({ error: false, message: "ok", data: details }),
      );

      const client = new Carrybee(config);
      const result = await client.getAddressDetails("House 1, Road 2, Dhaka");

      expect(result).toEqual(details);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/api/v2/address-details`);
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual({
        query: "House 1, Road 2, Dhaka",
      });
    });
  });

  describe("store endpoints", () => {
    it("createStore posts the payload to the stores endpoint", async () => {
      const response = { error: false, message: "Store created", data: null };
      fetchMock.mockResolvedValue(mockResponse(response));

      const client = new Carrybee(config);
      const result = await client.createStore(createStorePayload);

      expect(result).toEqual(response);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/api/v2/stores`);
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual(createStorePayload);
    });

    it("getStores unwraps the stores array", async () => {
      const stores = [
        {
          id: "STORE-1",
          name: "Main Store",
          contact_person_name: "Rafid Ahmed",
          contact_person_number: "01700000000",
          address: "House 1, Road 2, Dhaka",
          city_id: 1,
          zone_id: 2,
          area_id: 3,
          is_active: true,
          is_approved: true,
          is_default_pickup_store: true,
          is_default_return_store: false,
          pending_count: 0,
        },
      ];
      fetchMock.mockResolvedValue(
        mockResponse({ error: false, message: "ok", data: { stores } }),
      );

      const client = new Carrybee(config);
      const result = await client.getStores();

      expect(result).toEqual(stores);
      expect(fetchMock.mock.calls[0][0]).toBe(`${BASE_URL}/api/v2/stores`);
    });
  });

  describe("reverse pickup endpoints", () => {
    it("createReversePickup posts the payload and unwraps data", async () => {
      const data = {
        consignment_id: "CB-RP-001",
        store_id: "STORE-1",
        merchant_order_id: "",
        delivery_fee: "80",
      };
      fetchMock.mockResolvedValue(
        mockResponse({ error: false, message: "ok", data }),
      );

      const client = new Carrybee(config);
      const result = await client.createReversePickup(reversePickupPayload);

      expect(result).toEqual(data);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/api/v2/orders/reverse-pickup`);
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual(reversePickupPayload);
    });

    it("createReversePickupFromOrder posts to the consignment-scoped endpoint", async () => {
      const data = {
        consignment_id: "CB-RP-002",
        store_id: "STORE-1",
        merchant_order_id: "",
        delivery_fee: "80",
      };
      fetchMock.mockResolvedValue(
        mockResponse({ error: false, message: "ok", data }),
      );

      const client = new Carrybee(config);
      const result = await client.createReversePickupFromOrder("CB-001");

      expect(result).toEqual(data);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/api/v2/orders/CB-001/reverse-pickup`);
      expect(init.method).toBe("POST");
    });
  });

  describe("createExchange", () => {
    it("posts to the exchange endpoint and unwraps the order", async () => {
      const order = {
        consignment_id: "CB-EX-001",
        store_id: "STORE-1",
        merchant_order_id: "MO-002",
        collectable_amount: "500",
        cod_fee: 25,
        delivery_fee: "80",
      };
      fetchMock.mockResolvedValue(
        mockResponse({ error: false, message: "ok", data: { order } }),
      );

      const exchangeData = { collectable_amount: 500, item_weight: 300 };

      const client = new Carrybee(config);
      const result = await client.createExchange("CB-001", exchangeData);

      expect(result).toEqual({ order });
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/api/v2/orders/CB-001/exchange`);
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual(exchangeData);
    });
  });

  describe("error handling", () => {
    it("throws with the status code and response body", async () => {
      fetchMock.mockResolvedValue(
        mockResponse("Unauthorized", { ok: false, status: 401 }),
      );

      const client = new Carrybee(config);

      await expect(client.getCities()).rejects.toThrow(
        "Carrybee API error 401: Unauthorized",
      );
    });

    it("throws for failed POST requests too", async () => {
      fetchMock.mockResolvedValue(
        mockResponse('{"message":"invalid payload"}', {
          ok: false,
          status: 422,
        }),
      );

      const client = new Carrybee(config);

      await expect(client.createOrder(createOrderPayload)).rejects.toThrow(
        'Carrybee API error 422: {"message":"invalid payload"}',
      );
    });
  });
});

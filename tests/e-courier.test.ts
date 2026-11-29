import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ECourier from "../src/providers/e-courier";

const BASE_URL = "https://backoffice.ecourier.com.bd/api";
const config = {
  apiKey: "test-key",
  apiSecret: "test-secret",
  userId: "test-user",
};

const createOrderPayload = {
  recipient_name: "Rafid Ahmed",
  recipient_mobile: "01700000000",
  recipient_city: "Dhaka",
  recipient_thana: "Mohammadpur",
  recipient_area: "Mohammadpur",
  recipient_address: "House 1, Road 2, Dhaka",
  package_code: "PKG-001",
  product_price: 500,
  payment_method: "COD",
  recipient_zip: "1207",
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

describe("ECourier", () => {
  describe("constructor", () => {
    it("uses the production base url by default", async () => {
      fetchMock.mockResolvedValue(
        mockResponse({
          response_code: 200,
          message: "ok",
          errors: [],
          ID: "1",
        }),
      );

      const client = new ECourier(config);
      await client.createOrder(createOrderPayload);

      expect(fetchMock.mock.calls[0][0]).toBe(`${BASE_URL}/order-place`);
    });

    it("uses a custom base_url when provided", async () => {
      fetchMock.mockResolvedValue(
        mockResponse({
          response_code: 200,
          message: "ok",
          errors: [],
          ID: "1",
        }),
      );

      const client = new ECourier({
        ...config,
        base_url: "https://staging.ecourier.com.bd/api",
      });
      await client.createOrder(createOrderPayload);

      expect(fetchMock.mock.calls[0][0]).toBe(
        "https://staging.ecourier.com.bd/api/order-place",
      );
    });

    it("strips trailing slashes from a custom base_url", async () => {
      fetchMock.mockResolvedValue(
        mockResponse({
          response_code: 200,
          message: "ok",
          errors: [],
          ID: "1",
        }),
      );

      const client = new ECourier({
        ...config,
        base_url: "https://staging.ecourier.com.bd/api///",
      });
      await client.createOrder(createOrderPayload);

      expect(fetchMock.mock.calls[0][0]).toBe(
        "https://staging.ecourier.com.bd/api/order-place",
      );
    });
  });

  describe("headers", () => {
    it("sends API-KEY, API-SECRET and USER-ID on every request", async () => {
      fetchMock.mockResolvedValue(
        mockResponse({
          response_code: 200,
          message: "ok",
          errors: [],
          ID: "1",
        }),
      );

      const client = new ECourier(config);
      await client.createOrder(createOrderPayload);

      const [, init] = fetchMock.mock.calls[0];
      expect(init.headers).toMatchObject({
        "API-KEY": "test-key",
        "API-SECRET": "test-secret",
        "USER-ID": "test-user",
        "Content-Type": "application/json",
      });
    });
  });

  describe("createOrder", () => {
    it("posts the payload and returns the parsed response", async () => {
      const response = {
        errors: [],
        response_code: 200,
        message: "Order placed",
        ID: "EC-001",
      };
      fetchMock.mockResolvedValue(mockResponse(response));

      const client = new ECourier(config);
      const result = await client.createOrder(createOrderPayload);

      expect(result).toEqual(response);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/order-place`);
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual(createOrderPayload);
    });

    it("forwards optional fields", async () => {
      fetchMock.mockResolvedValue(
        mockResponse({
          errors: [],
          response_code: 200,
          message: "ok",
          ID: "1",
        }),
      );

      const payload = {
        ...createOrderPayload,
        parcel_type: "document",
        pick_hub: 5,
        number_of_item: 3,
        special_instruction: "Fragile",
      };

      const client = new ECourier(config);
      await client.createOrder(payload);

      const [, init] = fetchMock.mock.calls[0];
      expect(JSON.parse(init.body)).toEqual(payload);
    });
  });

  describe("trackOrder", () => {
    it("posts product_id when provided", async () => {
      const response = {
        response_code: 200,
        message: "ok",
        query_data: [],
      };
      fetchMock.mockResolvedValue(mockResponse(response));

      const client = new ECourier(config);
      const result = await client.trackOrder("PROD-001");

      expect(result).toEqual(response);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/track`);
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual({ product_id: "PROD-001" });
    });

    it("posts ecr when provided", async () => {
      fetchMock.mockResolvedValue(
        mockResponse({ response_code: 200, message: "ok", query_data: [] }),
      );

      const client = new ECourier(config);
      await client.trackOrder(undefined, "ECR-001");

      const [, init] = fetchMock.mock.calls[0];
      expect(JSON.parse(init.body)).toEqual({ ecr: "ECR-001" });
    });

    it("posts both when both are provided", async () => {
      fetchMock.mockResolvedValue(
        mockResponse({ response_code: 200, message: "ok", query_data: [] }),
      );

      const client = new ECourier(config);
      await client.trackOrder("PROD-001", "ECR-001");

      const [, init] = fetchMock.mock.calls[0];
      expect(JSON.parse(init.body)).toEqual({
        product_id: "PROD-001",
        ecr: "ECR-001",
      });
    });
  });

  describe("cancelOrder", () => {
    it("posts tracking and comment to the cancel endpoint", async () => {
      const response = { success: "true", message: "Order cancelled" };
      fetchMock.mockResolvedValue(mockResponse(response));

      const client = new ECourier(config);
      const result = await client.cancelOrder("EC-001", "Customer request");

      expect(result).toEqual(response);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/cancel-order`);
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual({
        tracking: "EC-001",
        comment: "Customer request",
      });
    });
  });

  describe("getPackages", () => {
    it("posts to the packages endpoint and returns the array", async () => {
      const packages = [
        {
          package_name: "Standard",
          package_code: "STD",
          shipping_charge: "60",
          weight: "1",
          delivery_time: "2",
          coverage_id: "1",
          coverage: "Dhaka",
        },
      ];
      fetchMock.mockResolvedValue(mockResponse(packages));

      const client = new ECourier(config);
      const result = await client.getPackages();

      expect(result).toEqual(packages);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/packages`);
      expect(init.method).toBe("POST");
    });
  });

  describe("fraudCheck", () => {
    it("posts the phone number and returns the fraud check response", async () => {
      const response = {
        success: true,
        response_code: 200,
        customer_status: "good",
        message: ["No fraud detected"],
      };
      fetchMock.mockResolvedValue(mockResponse(response));

      const client = new ECourier(config);
      const result = await client.fraudCheck("01700000000");

      expect(result).toEqual(response);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/fraud-status-check`);
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual({ number: "01700000000" });
    });
  });

  describe("location endpoints", () => {
    it("getCities posts and returns the cities array", async () => {
      const cities = [{ name: "Dhaka", value: "dhaka" }];
      fetchMock.mockResolvedValue(mockResponse(cities));

      const client = new ECourier(config);
      const result = await client.getCities();

      expect(result).toEqual(cities);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/city-list`);
      expect(init.method).toBe("POST");
    });

    it("getThanas posts city and unwraps the message array", async () => {
      const thanas = [{ name: "Mohammadpur", value: "mohammadpur" }];
      fetchMock.mockResolvedValue(
        mockResponse({ success: true, message: thanas }),
      );

      const client = new ECourier(config);
      const result = await client.getThanas("Dhaka");

      expect(result).toEqual(thanas);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/thana-list`);
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual({ city: "Dhaka" });
    });

    it("getAreas posts postcode and unwraps the message array", async () => {
      const areas = [{ name: "Mohammadpur", value: "1207" }];
      fetchMock.mockResolvedValue(
        mockResponse({ success: true, message: areas }),
      );

      const client = new ECourier(config);
      const result = await client.getAreas("1207");

      expect(result).toEqual(areas);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/area-list`);
      expect(JSON.parse(init.body)).toEqual({ postcode: "1207" });
    });

    it("getBranches posts and unwraps the message array", async () => {
      const branches = [{ name: "Dhaka Main", value: 1 }];
      fetchMock.mockResolvedValue(
        mockResponse({ success: true, message: branches }),
      );

      const client = new ECourier(config);
      const result = await client.getBranches();

      expect(result).toEqual(branches);
      const [url] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/branch-list`);
    });
  });

  describe("getPaymentStatus", () => {
    it("posts tracking and returns the payment status", async () => {
      const response = { success: true, message: "Payment cleared" };
      fetchMock.mockResolvedValue(mockResponse(response));

      const client = new ECourier(config);
      const result = await client.getPaymentStatus("EC-001");

      expect(result).toEqual(response);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/payment-status`);
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual({ tracking: "EC-001" });
    });
  });

  describe("trackChild", () => {
    it("posts to the track-child endpoint", async () => {
      fetchMock.mockResolvedValue(
        mockResponse({ response_code: 200, message: "ok", query_data: [] }),
      );

      const client = new ECourier(config);
      await client.trackChild("PROD-001");

      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/track-child`);
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual({ product_id: "PROD-001" });
    });
  });

  describe("cancelChildOrder", () => {
    it("posts to the cancel-order-child endpoint", async () => {
      const response = { success: "true", message: "Child order cancelled" };
      fetchMock.mockResolvedValue(mockResponse(response));

      const client = new ECourier(config);
      const result = await client.cancelChildOrder("EC-001", "Duplicate");

      expect(result).toEqual(response);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/cancel-order-child`);
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual({
        tracking: "EC-001",
        comment: "Duplicate",
      });
    });
  });

  describe("error handling", () => {
    it("throws with the status code and response body", async () => {
      fetchMock.mockResolvedValue(
        mockResponse("Unauthorized", { ok: false, status: 401 }),
      );

      const client = new ECourier(config);

      await expect(client.createOrder(createOrderPayload)).rejects.toThrow(
        "eCourier API error 401: Unauthorized",
      );
    });

    it("throws for failed tracking requests", async () => {
      fetchMock.mockResolvedValue(
        mockResponse('{"message":"not found"}', { ok: false, status: 404 }),
      );

      const client = new ECourier(config);

      await expect(client.trackOrder("INVALID")).rejects.toThrow(
        'eCourier API error 404: {"message":"not found"}',
      );
    });
  });
});

export type WebhookHeaders = Record<string, string | undefined>;

export function getHeader(
  headers: WebhookHeaders,
  name: string,
): string | undefined {
  const target = name.toLowerCase();

  for (const key of Object.keys(headers)) {
    if (key.toLowerCase() === target) {
      return headers[key];
    }
  }

  return undefined;
}

export function parseWebhookBody(
  body: string | object,
): Record<string, unknown> {
  const payload = typeof body === "string" ? JSON.parse(body) : body;

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new Error("Invalid webhook payload format");
  }

  return payload as Record<string, unknown>;
}

export function requireWebhookSecret(
  secret: string | undefined,
  provider: string,
  field = "webhook_secret",
): string {
  if (!secret) {
    throw new Error(
      `${provider} webhook secret is not configured. Pass \`${field}\` in the ${provider} config.`,
    );
  }

  return secret;
}

export function assertSecretMatch(
  provider: string,
  headerName: string,
  provided: string | undefined,
  expected: string,
): void {
  if (!provided) {
    throw new Error(
      `${provider} webhook verification failed: missing ${headerName} header`,
    );
  }

  if (provided !== expected) {
    throw new Error(`${provider} webhook verification failed: invalid secret`);
  }
}

export function requireField(
  payload: Record<string, unknown>,
  field: string,
): void {
  if (!payload[field]) {
    throw new Error(`Invalid webhook payload: missing ${field} field`);
  }
}

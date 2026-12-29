import {
  CF_ACCOUNT_ID,
  CF_API_TOKEN,
  CF_D1_DATABASE_ID,
  isCloudflareD1Configured,
} from "./config";

interface D1Response<T> {
  success: boolean;
  errors?: Array<{ message: string }>;
  result?: Array<{
    results?: T[];
    success?: boolean;
    meta?: { changes?: number };
  }>;
}

export async function d1Query<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T[]> {
  if (!isCloudflareD1Configured()) {
    throw new Error("Cloudflare D1 is not configured.");
  }

  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/d1/database/${CF_D1_DATABASE_ID}/query`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${CF_API_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ sql, params }),
    cache: "no-store",
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Cloudflare D1 HTTP ${response.status}: ${text.slice(0, 200)}`);
  }

  const payload = (await response.json()) as D1Response<T>;
  if (!payload.success) {
    const msg = payload.errors?.[0]?.message ?? "D1 query failed";
    throw new Error(msg);
  }

  return payload.result?.[0]?.results ?? [];
}

export async function d1Exec(sql: string, params: unknown[] = []): Promise<void> {
  await d1Query(sql, params);
}

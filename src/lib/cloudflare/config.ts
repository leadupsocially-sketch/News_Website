export const CF_ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID ?? "";
export const CF_D1_DATABASE_ID = process.env.CLOUDFLARE_D1_DATABASE_ID ?? "";
export const CF_API_TOKEN = process.env.CLOUDFLARE_API_TOKEN ?? "";

export const CF_R2_PUBLIC_URL = process.env.CLOUDFLARE_R2_PUBLIC_URL ?? "";

export function isCloudflareD1Configured(): boolean {
  return Boolean(
    CF_ACCOUNT_ID &&
      CF_D1_DATABASE_ID &&
      CF_API_TOKEN &&
      !CF_ACCOUNT_ID.includes("your-cloudflare") &&
      !CF_D1_DATABASE_ID.includes("your-d1") &&
      !CF_API_TOKEN.includes("your-api-token")
  );
}

export function getBackendMode(): "cloudflare" | "demo" {
  return isCloudflareD1Configured() ? "cloudflare" : "demo";
}

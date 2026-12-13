function normalizeDomain(raw?: string): string {
  if (!raw) return "";
  return raw
    .trim()
    .replace(/^https?:\/\//, "")
    .replace(/:\d+$/, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "");
}

const configuredBase = normalizeDomain(process.env.NEXT_PUBLIC_BASE_DOMAIN);

export const SITE_DOMAIN =
  configuredBase && configuredBase !== "localhost" && configuredBase !== "127.0.0.1"
    ? configuredBase
    : "topsupplementsonline.com";

export const SITE_CANONICAL_HOST = `www.${SITE_DOMAIN}`;
export const SITE_URL = `https://${SITE_CANONICAL_HOST}`;

export function getSubdomainHost(subdomain: string): string {
  return `${subdomain}.${SITE_DOMAIN}`;
}

export function getSubdomainUrl(subdomain: string): string {
  return `https://${subdomain}.${SITE_DOMAIN}`;
}

import { publicApiBaseUrl, publicR2BaseUrl } from "@/lib/publicEnv";

function hostnameOf(raw: string): string | null {
  try {
    return new URL(raw).hostname.toLowerCase();
  } catch {
    return null;
  }
}

/** Hosts the storefront may proxy for lesson materials / PDFs. */
export function isAllowedMediaHost(hostname: string): boolean {
  const host = hostname.trim().toLowerCase();
  if (!host) return false;

  const r2Host = hostnameOf(publicR2BaseUrl);
  if (r2Host && (host === r2Host || host.endsWith(`.${r2Host}`))) {
    return true;
  }
  if (host === "r2.dev" || host.endsWith(".r2.dev")) {
    return true;
  }

  const trustedFragments = [
    "amazonaws.com",
    "cloudfront.net",
    "digitaloceanspaces.com",
    "b-cdn.net",
    "bunnycdn.com",
    "minar",
    "lurnic",
  ];

  if (publicApiBaseUrl) {
    const apiHost = hostnameOf(publicApiBaseUrl);
    if (apiHost && (host === apiHost || host.endsWith(`.${apiHost}`))) {
      return true;
    }
  }

  return trustedFragments.some((fragment) => host.includes(fragment));
}

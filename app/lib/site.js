// Single source of truth for the public site URL.
// Set NEXT_PUBLIC_SITE_URL to the custom domain (for example https://indiaelects.in)
// before deploying the domain migration. Until then the current production URL is used.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://indiaelects.vercel.app"
).replace(/\/+$/, "");

export const SITE_NAME = "India Elects";

export const DEFAULT_TITLE =
  "India Elects | Get Latest Indian Election Data & Political Information";

export const DEFAULT_DESCRIPTION =
  "Get the latest Indian election data, Prime Ministers list, neighboring countries info, and comprehensive political information. Your source for Indian politics and governance.";

export function absoluteUrl(path = "/") {
  if (
    !path ||
    path === "/"
  ) {
    return SITE_URL;
  }
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

// Canonical slug helpers. URLs stay lower-case and stable so that one page
// never has multiple live casings.
export function loksabhaSlug(name = "") {
  return String(name).trim().toLowerCase().replace(/\s+/g, " ");
}

export function biharSlug(name = "") {
  return String(name)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
}

export function loksabhaConstituencyPath(name) {
  return `/loksabha_result_2024/${encodeURIComponent(loksabhaSlug(name))}`;
}

export function biharConstituencyPath(name) {
  return `/bihar-election-2025/${encodeURIComponent(biharSlug(name))}`;
}

export function decodeSlugParam(value = "") {
  let decoded = value;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    // already decoded
  }
  return decoded.replace(/%20/g, " ").replace(/%26/g, "&");
}

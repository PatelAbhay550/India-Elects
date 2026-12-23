import { SITE_URL } from "./lib/site";

export default function robots() {
  let host = SITE_URL;
  try {
    host = new URL(SITE_URL).host;
  } catch {}
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host,
  };
}

import { buildSitemapUrls, sitemapIndexXml, SITEMAP_FILES } from "@/app/lib/sitemaps";

export const revalidate = 3600;

export async function GET() {
  const sitemaps = await buildSitemapUrls();
  // Only list sitemaps that contain valid URLs. Empty categories are added
  // automatically as soon as their pages are published.
  const files = SITEMAP_FILES.filter((file) => (sitemaps[file] || []).length > 0);

  return new Response(sitemapIndexXml(files), {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

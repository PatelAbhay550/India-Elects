import { buildSitemapUrls, urlsetXml, SITEMAP_FILES } from "@/app/lib/sitemaps";

export const revalidate = 3600;

export async function GET(_request, { params }) {
  const { type } = await params;
  const file = type.endsWith(".xml") ? type : `${type}.xml`;
  if (!SITEMAP_FILES.includes(file)) {
    return new Response("Not found", { status: 404 });
  }

  const sitemaps = await buildSitemapUrls();
  const xml = urlsetXml(sitemaps[file] || []);

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

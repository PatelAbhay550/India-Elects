import { SITE_URL, loksabhaConstituencyPath, biharConstituencyPath } from "./site";
import { getLoksabha2024Results, getBihar2025Candidates, getPoliticians, getBlogs } from "./data";
import { ASSEMBLY_LIST, assemblyStatePath } from "./assembly";

const LASTMOD = {
  pages: "2026-12-23",
  loksabha: "2024-06-08",
  bihar: "2025-11-23",
  politicians: "2026-12-23",
  blogs: "2026-12-23",
  assembly: "2026-12-23",
};

function xmlEscape(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function urlEntry({ loc, lastmod, changefreq = "weekly", priority = 0.7 }) {
  return (
    "  <url>\n" +
    `    <loc>${xmlEscape(`${SITE_URL}${loc}`)}</loc>\n` +
    (lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : "") +
    `    <changefreq>${changefreq}</changefreq>\n` +
    `    <priority>${priority}</priority>\n` +
    "  </url>"
  );
}

export function urlsetXml(urls) {
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map(urlEntry).join("\n") +
    "\n</urlset>\n"
  );
}

export function sitemapIndexXml(files) {
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    files
      .map(
        (file) =>
          "  <sitemap>\n" +
          `    <loc>${xmlEscape(`${SITE_URL}/sitemaps/${file}`)}</loc>\n` +
          (file.lastmod ? `    <lastmod>${file.lastmod}</lastmod>\n` : "") +
          "  </sitemap>"
      )
      .join("\n") +
    "\n</sitemapindex>\n"
  );
}

async function safe(promise, fallback = []) {
  try {
    return await promise;
  } catch (error) {
    console.error("Sitemap data error:", error.message);
    return fallback;
  }
}

// Returns { "lok-sabha.xml": [urls], ... } with only valid, indexable URLs.
export async function buildSitemapUrls() {
  const [loksabha, bihar, politicians, blogs] = await Promise.all([
    safe(getLoksabha2024Results()),
    safe(getBihar2025Candidates()),
    safe(getPoliticians()),
    safe(getBlogs(), {}),
  ]);

  const loksabhaNames = [...new Set(loksabha.map((r) => r.constituency).filter(Boolean))];
  const biharNames = [...new Set(bihar.map((r) => r.AC_Name).filter(Boolean))];

  const pages = [
    { loc: "/", changefreq: "daily", priority: 1 },
    { loc: "/prime-ministers", changefreq: "monthly", priority: 0.6 },
    { loc: "/cheif-ministers-list", changefreq: "weekly", priority: 0.6 },
    { loc: "/Governors-list", changefreq: "weekly", priority: 0.6 },
    { loc: "/neighbouring-countries", changefreq: "monthly", priority: 0.5 },
    { loc: "/AboutUs", changefreq: "yearly", priority: 0.4 },
    { loc: "/ContactUs", changefreq: "yearly", priority: 0.3 },
    { loc: "/PrivacyPolicy", changefreq: "yearly", priority: 0.3 },
  ].map((u) => ({ ...u, lastmod: LASTMOD.pages }));

  const lokSabh = [
    { loc: "/loksabha_result_2024", lastmod: LASTMOD.loksabha, changefreq: "weekly", priority: 0.9 },
    ...loksabhaNames.map((name) => ({
      loc: loksabhaConstituencyPath(name),
      lastmod: LASTMOD.loksabha,
      changefreq: "monthly",
      priority: 0.7,
    })),
  ];

  const assembly = [
    { loc: "/assembly", lastmod: LASTMOD.assembly, changefreq: "weekly", priority: 0.9 },
    ...ASSEMBLY_LIST.map((state) => ({
      loc: assemblyStatePath(state.stateSlug),
      lastmod: LASTMOD.assembly,
      changefreq: "weekly",
      priority: 0.9,
    })),
    { loc: "/stateresults", lastmod: "2024-06-08", changefreq: "monthly", priority: 0.7 },
    { loc: "/stateresults/Andhrapradesh", lastmod: "2024-06-08", changefreq: "monthly", priority: 0.7 },
    { loc: "/stateresults/Sikkim", lastmod: "2024-06-08", changefreq: "monthly", priority: 0.7 },
    { loc: "/bihar-election-2025", lastmod: LASTMOD.bihar, changefreq: "weekly", priority: 0.9 },
    ...biharNames.map((name) => ({
      loc: biharConstituencyPath(name),
      lastmod: LASTMOD.bihar,
      changefreq: "monthly",
      priority: 0.7,
    })),
  ];

  const politicianPages = [
    { loc: "/politician", lastmod: LASTMOD.politicians, changefreq: "weekly", priority: 0.8 },
    ...(Array.isArray(politicians) ? politicians : [])
      .filter((p) => p?.name)
      .map((p) => ({
        loc: `/politician/${encodeURIComponent(p.name.replace(" ", "-").toLowerCase())}`,
        lastmod: LASTMOD.politicians,
        changefreq: "monthly",
        priority: 0.6,
      })),
  ];

  const analysis = [
    { loc: "/Summary", lastmod: LASTMOD.loksabha, changefreq: "monthly", priority: 0.7 },
    { loc: "/blogs", lastmod: LASTMOD.blogs, changefreq: "daily", priority: 0.7 },
    { loc: "/blogs/categories", lastmod: LASTMOD.blogs, changefreq: "weekly", priority: 0.5 },
  ];

  const categories = blogs?.categories || {};
  Object.keys(categories).forEach((category) => {
    analysis.push({
      loc: `/blogs/${encodeURIComponent(category)}`,
      lastmod: LASTMOD.blogs,
      changefreq: "weekly",
      priority: 0.6,
    });
    (categories[category] || []).forEach((blog) => {
      if (!blog?.title) return;
      const titleSlug = blog.title.replace(/ /g, "-").toLowerCase();
      analysis.push({
        loc: `/blogs/${encodeURIComponent(category)}/${encodeURIComponent(titleSlug)}`,
        lastmod: LASTMOD.blogs,
        changefreq: "monthly",
        priority: 0.6,
      });
    });
  });

  return {
    "pages.xml": pages,
    "lok-sabha.xml": lokSabh,
    "assembly.xml": assembly,
    "constituencies.xml": [],
    "politicians.xml": politicianPages,
    "parties.xml": [],
    "analysis.xml": analysis,
    "datasets.xml": [],
  };
}

export const SITEMAP_FILES = [
  "pages.xml",
  "lok-sabha.xml",
  "assembly.xml",
  "constituencies.xml",
  "politicians.xml",
  "parties.xml",
  "analysis.xml",
  "datasets.xml",
];

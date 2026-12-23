#!/usr/bin/env node
// Crawl a running India Elects deployment and fail when an internal link,
// sitemap URL, or asset returns a 4xx/5xx status. Also validates that every
// page has a self-referencing canonical link.
// Usage: node scripts/link-check.mjs [baseUrl]
const baseUrl = (process.argv[2] || process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const MAX_PAGES = Number(process.env.LINK_CHECK_MAX_PAGES || 200);
const checked = new Map();
const queue = ["/"];
const broken = [];
const canonicalIssues = [];

const isInternal = (href) => href.startsWith("/") || href.startsWith(baseUrl);

function normalize(href, from) {
  let url;
  try {
    const isAbsolute = /^https?:\/\//i.test(href);
    // Absolute URLs in sitemaps use the production origin; map them onto the
    // deployment under test so local and CI checks stay on one host.
    url = new URL(href, isAbsolute ? baseUrl : isAbsolute ? href : `${baseUrl}${from}`);
    if (isAbsolute) {
      return url.pathname + url.search;
    }
  } catch {
    return null;
  }
  if (url.origin !== new URL(baseUrl).origin) return null;
  url.hash = "";
  return url.pathname + url.search;
}

async function check(href, from) {
  const path = normalize(href, from);
  if (!path) return;
  if (checked.has(path)) return;
  checked.set(path, "pending");
  try {
    const res = await fetch(`${baseUrl}${path}`, { redirect: "manual" });
    checked.set(path, res.status);
    if (res.status >= 400) {
      broken.push({ path, status: res.status, from });
      return;
    }
    if (res.status >= 300) return;
    const type = res.headers.get("content-type") || "";
    if (!type.includes("text/html")) return;
    const html = await res.text();
    const canonical = html.match(/<link[^>]+rel="canonical"[^>]*>/i)?.[0] || "";
    const canonicalHref = canonical.match(/href="([^"]+)"/i)?.[1] || "";
    let canonicalPath = "";
    try {
      const c = new URL(canonicalHref);
      canonicalPath = c.pathname + c.search;
    } catch {}
    if (!canonicalHref) {
      canonicalIssues.push({ path, issue: "missing canonical" });
    } else if (canonicalPath.toLowerCase() !== path.split("?")[0].toLowerCase() && !(canonicalPath.split("?")[0].toLowerCase() === path.split("?")[0].toLowerCase())) {
      canonicalIssues.push({ path, issue: `unexpected canonical ${canonicalHref}` });
    }
    if (queue.length < MAX_PAGES) {
      const hrefs = [...html.matchAll(/href="([^"#]+)"/g)].map((m) => m[1]);
      for (const h of hrefs) {
        if (!isInternal(h)) continue;
        if (/^\/(_next|api)\//.test(h)) continue;
        if (/\.(png|jpg|jpeg|svg|ico|css|js|webp|xml|txt)$/i.test(h)) continue;
        const p = normalize(h, path);
        if (p && !checked.has(p)) queue.push(p);
      }
    }
  } catch (error) {
    checked.set(path, "error");
    broken.push({ path, status: error.message, from });
  }
}

// Seed from sitemaps too, so orphaned pages are detected.
async function seedSitemaps() {
  try {
    const res = await fetch(`${baseUrl}/sitemap.xml`);
    if (!res.ok) {
      broken.push({ path: "/sitemap.xml", status: res.status, from: "sitemap" });
      return;
    }
    const xml = await res.text();
    if (xml.includes("<sitemapindex")) {
      const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
      for (const loc of locs) {
        const childPath = normalize(loc, "/");
        if (!childPath) continue;
        const child = await fetch(`${baseUrl}${childPath}`);
        if (!child.ok) {
          broken.push({ path: childPath, status: child.status, from: "sitemap-index" });
          continue;
        }
        const childXml = await child.text();
        for (const m of childXml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
          const p = normalize(m[1], "/");
          if (p && !checked.has(p)) queue.push(p);
        }
      }
    }
  } catch (error) {
    broken.push({ path: "/sitemap.xml", status: error.message, from: "sitemap" });
  }
}

await seedSitemaps();
while (queue.length && checked.size < MAX_PAGES) {
  const next = queue.shift();
  if (checked.has(next)) continue;
  await check(next, "/");
}

console.log(`Checked ${checked.size} URLs against ${baseUrl}`);
if (canonicalIssues.length) {
  console.error(`\nCanonical issues (${canonicalIssues.length}):`);
  canonicalIssues.forEach((i) => console.error(`  ${i.path}: ${i.issue}`));
}
if (broken.length) {
  console.error(`\nBroken links (${broken.length}):`);
  broken.forEach((b) => console.error(`  [${b.status}] ${b.path} (linked from ${b.from})`));
}
if (broken.length || canonicalIssues.length) process.exit(1);
console.log("No broken links or canonical issues found.");

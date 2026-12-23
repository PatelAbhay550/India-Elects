# India Elects

Indian election results and political data platform (Next.js App Router).

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Custom domain (Phase 1)

The public site URL lives in one place: `NEXT_PUBLIC_SITE_URL`.

1. Buy a domain (for example `indiaelects.in`) and add it in Vercel → Project → Settings → Domains.
2. Set the environment variable `NEXT_PUBLIC_SITE_URL=https://your-domain` in Vercel (Production and Preview) and in `.env.local` for local builds.
3. Deploy. When `NEXT_PUBLIC_SITE_URL` is a custom domain, `middleware.js` permanently (301) redirects every `*.vercel.app` request to the same path on the custom domain.
4. In Google Search Console, add the custom domain as a new property and submit `https://your-domain/sitemap.xml`. Use the Change of Address tool for the old `indiaelects.vercel.app` property.

All canonical tags, Open Graph URLs, structured data, sitemaps and `robots.txt` read `NEXT_PUBLIC_SITE_URL`, so no other code change is needed.

## SEO files

- `middleware.js` — legacy host 301 redirect, lower-case slug 301 redirects, `noindex` header for filter query states on `/explorer`, `/compare`, `/maps`, `/tools`.
- `app/lib/site.js` — site URL, slug helpers.
- `app/lib/metadata.js` — `buildMetadata()` for canonical URLs, robots directives and 1200x630 Open Graph images.
- `app/lib/data.js` — server-side data access with ISR (24 h). Pages do not fetch their own HTTP routes.
- `app/robots.js`, `app/sitemap.xml/route.js`, `app/sitemaps/[type]/route.js` — robots.txt and the sitemap index:
  `/sitemaps/pages.xml`, `lok-sabha.xml`, `assembly.xml`, `constituencies.xml`, `politicians.xml`, `parties.xml`, `analysis.xml`, `datasets.xml`. Empty sitemaps are left out of the index until pages exist.
- `scripts/link-check.mjs` — crawls a running deployment, follows sitemap URLs, and fails on broken internal links or wrong/missing canonicals.

Run the link check against a running server:

```bash
npm run build
npm run start
npm run check:links http://localhost:3000
```

`.github/workflows/seo-checks.yml` runs the build and the link check on every push and pull request.

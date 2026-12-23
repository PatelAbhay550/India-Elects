
// Server-side data access. Pages call upstream sources directly instead of
// fetching back through their own public HTTP route, so a custom-domain
// migration or a cold deployment cannot break server rendering.

const REVALIDATE = 86400; // 24 hours

const SOURCES = {
  loksabha2024: [
    "https://www.thehindu.com/static/content/election-results/electionresults/static/data/loksabha/india_data_2024.json",
    "https://indiaelects.vercel.app/api/e2024",
  ],
  loksabhaSummary2024: [
    "https://www.thehindu.com/static/content/election-results/electionresults/static//data/loksabha/india_voteshare_2024.json",
    "https://indiaelects.vercel.app/api/summary",
  ],
  bihar2025: [
    "https://www.thehindu.com/infographics/2025-11-16/bihar-assembly-election-results-2025/assets/data/2025.json",
    "https://indiaelects.vercel.app/api/bihar2025",
  ],
  andhra2024: [
    "https://www.thehindu.com/static/content/election-results/electionresults/static/data/assemblyelections/andhrapradesh_data_2024.json",
    "https://indiaelects.vercel.app/api/andhraresult",
  ],
  sikkim2024: [
    "https://www.thehindu.com/static/content/election-results/electionresults/static/data/assemblyelections/sikkim_data_2024.json",
    "https://indiaelects.vercel.app/api/sikkimresult",
  ],
  politicians: ["https://xanimewatcher.vercel.app/politiciansdata.json"],
  blogs: ["https://xanimewatcher.vercel.app/blogs.json"],
  governors: ["https://xanimewatcher.vercel.app/Governers.json"],
  chiefMinisters: ["https://xanimewatcher.vercel.app/ChiefMinisters.json"],
};

async function fetchJson(urls, revalidate = REVALIDATE) {
  let lastError;
  for (const url of urls) {
    try {
      const res = await fetch(url, {
        next: { revalidate },
        headers: {
          Accept: "application/json",
          "User-Agent": "Mozilla/5.0 (compatible; IndiaElects/1.0)",
        },
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} from ${url}`);
      }
      return await res.json();
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error("Failed to fetch data");
}

export async function getLoksabha2024Results() {
  const data = await fetchJson(SOURCES.loksabha2024);
  return Array.isArray(data) ? data : [];
}

export async function getLoksabhaSummary2024() {
  return fetchJson(SOURCES.loksabhaSummary2024);
}

export async function getBihar2025Candidates() {
  const data = await fetchJson(SOURCES.bihar2025);
  const candidates = Array.isArray(data)
    ? data
    : Object.values(data).flat();
  return candidates.map((candidate) => ({
    ...candidate,
    Vote_Percentage:
      candidate.Vote_Percentage ??
      (candidate.Polled_Votes
        ? ((candidate.Votes / candidate.Polled_Votes) * 100).toFixed(2)
        : "0.00"),
  }));
}

export async function getAndhra2024Results() {
  return fetchJson(SOURCES.andhra2024);
}

export async function getSikkim2024Results() {
  return fetchJson(SOURCES.sikkim2024);
}

export async function getPoliticians() {
  return fetchJson(SOURCES.politicians);
}

export async function getBlogs() {
  return fetchJson(SOURCES.blogs);
}

export async function getGovernors() {
  return fetchJson(SOURCES.governors);
}

export async function getChiefMinisters() {
  return fetchJson(SOURCES.chiefMinisters);
}

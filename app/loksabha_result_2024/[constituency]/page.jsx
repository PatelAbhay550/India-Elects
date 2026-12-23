import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";
import { toTitleCase } from "@/app/lib/TitleCase";
import { getLoksabha2024Results } from "@/app/lib/data";
import {
  SITE_URL,
  loksabhaConstituencyPath,
  loksabhaSlug,
  decodeSlugParam,
} from "@/app/lib/site";
import { buildMetadata, ogImageUrl } from "@/app/lib/metadata";
import Breadcrumbs from "@/components/Breadcrumbs";

export const revalidate = 3600;
export const dynamicParams = true;

const ECI_RESULTS_URL = "https://results.eci.gov.in/";

function formatNumber(value) {
  if (typeof value === "number") return value.toLocaleString("en-IN");
  const numeric = Number(String(value ?? "").replace(/,/g, ""));
  return Number.isFinite(numeric) ? numeric.toLocaleString("en-IN") : String(value ?? "");
}

function findConstituency(results, param) {
  const name = decodeSlugParam(param).toLowerCase();
  return results.find((result) => result.constituency?.toLowerCase() === name);
}

export async function generateMetadata({ params }) {
  const { constituency } = await params;
  const name = decodeSlugParam(constituency);

  let result;
  try {
    const results = await getLoksabha2024Results();
    result = findConstituency(results, constituency);
  } catch (error) {
    console.error("Lok Sabha metadata error:", error.message);
  }

  if (!result) {
    return {
      title: `${toTitleCase(name)} Lok Sabha Result 2024 | India Elects`,
      description: `Lok Sabha election result information for ${toTitleCase(name)}.`,
      robots: { index: false, follow: true },
    };
  }

  const displayName = toTitleCase(result.constituency);
  const winner = toTitleCase(result.leadingCandidate || "");
  const party = result.leadingParty || "";
  const margin = formatNumber(result.margin);
  const canonicalPath = loksabhaConstituencyPath(result.constituency);
  const title = `${displayName} Lok Sabha Election Result 2024: Winner, Votes & Margin`;
  const description = `${displayName} election result 2024. View ${winner}'s victory margin of ${margin} votes, candidate-wise votes, party vote share and previous election results.`;
  const image = ogImageUrl({
    title: `${displayName} Lok Sabha Result 2024`,
    subtitle: `${winner} (${party}) won by ${margin} votes`,
  });

  return buildMetadata({
    title,
    description,
    path: canonicalPath,
    image,
    type: "article",
    publishedTime: "2024-06-04T00:00:00+05:30",
    modifiedTime: "2024-06-08T00:00:00+05:30",
    keywords: [
      `${displayName} Lok Sabha result 2024`,
      `${displayName} election winner 2024`,
      `${displayName} MP name`,
      `${winner} total votes`,
      `${displayName} election victory margin`,
      `${displayName} election candidate list`,
      `${displayName} Lok Sabha vote share`,
    ],
  });
}

function generateStructuredData(constituencyName, result, canonicalPath) {
  const url = `${SITE_URL}${canonicalPath}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: `${constituencyName} Lok Sabha Election Result 2024`,
        description: `Complete 2024 Lok Sabha election result for ${constituencyName} parliamentary constituency including winner ${toTitleCase(result.leadingCandidate || "")} (${result.leadingParty || ""}) and victory margin.`,
        inLanguage: "en-IN",
        isPartOf: { "@type": "WebSite", name: "India Elects", url: SITE_URL },
        datePublished: "2024-06-04",
        dateModified: "2024-06-08",
        publisher: {
          "@type": "Organization",
          name: "India Elects",
          url: SITE_URL,
          logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` },
        },
        mainEntity: {
          "@type": "Event",
          name: `${constituencyName} Constituency - Indian General Election 2024`,
          startDate: "2024-04-19",
          endDate: "2024-06-01",
          location: {
            "@type": "Place",
            name: constituencyName,
            containedInPlace: { "@type": "Country", name: "India" },
          },
        },
      },
    ],
  };
}

const parseVoteShareHTML = (html) => {
  if (!html) return [];
  const candidates = [];
  const regex =
    /<tr>\s*<td[^>]*>\s*<span><strong>([^<]+)<\/strong><\/span>\s*<span>([^<]+)<\/span>\s*<\/td>\s*<td>\s*<span><strong>([^<]+)<\/strong><\/span>\s*(?:<span>Lead ([^<]+)<\/span>\s*)?<span>Vote Share ([^<]+)<\/span>/gi;

  let match;
  while ((match = regex.exec(html)) !== null) {
    candidates.push({
      name: match[1].trim(),
      party: match[2].trim(),
      votes: match[3].trim(),
      lead: match[4] ? match[4].trim() : null,
      voteShare: match[5].trim(),
    });
  }
  return candidates;
};

export default async function ConstituencyPage({ params }) {
  const { constituency } = await params;

  let data;
  try {
    data = await getLoksabha2024Results();
  } catch (error) {
    console.error("Lok Sabha data error:", error.message);
    return (
      <div className="container mx-auto p-4 text-red-600">
        Unable to load election data right now. Please try again shortly.
      </div>
    );
  }

  const matchedResult = findConstituency(data, constituency);
  if (!matchedResult) {
    notFound();
  }

  const canonicalPath = loksabhaConstituencyPath(matchedResult.constituency);
  const requestedPath = `/loksabha_result_2024/${encodeURIComponent(constituency.toLowerCase())}`;
  if (requestedPath !== canonicalPath && constituency.toLowerCase() !== loksabhaSlug(matchedResult.constituency)) {
    permanentRedirect(canonicalPath);
  }

  const displayName = toTitleCase(matchedResult.constituency);
  const structuredData = generateStructuredData(displayName, matchedResult, canonicalPath);

  // Candidate-wise vote share is an optional enrichment. A failure here must
  // never block the core result page.
  let voteShareData = [];
  if (matchedResult.constNo) {
    try {
      const voteShareRes = await fetch(
        `https://www.oneindia.com/elections-common/index.php?page=loksabhaConstituencyDetails&action=getCandidatesResultsAjax&year=2024&pc_id=${matchedResult.constNo}`,
        {
          next: { revalidate: 86400 },
          signal: AbortSignal.timeout(8000),
        }
      );
      if (voteShareRes.ok) {
        const html = await voteShareRes.text();
        voteShareData = parseVoteShareHTML(html);
      }
    } catch (err) {
      console.error("Failed to fetch vote share data:", err.message);
    }
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <Breadcrumbs
        path={canonicalPath}
        items={[
          { name: "Home", href: "/" },
          { name: "Lok Sabha", href: "/loksabha_result_2024" },
          { name: "2024", href: "/loksabha_result_2024" },
          { name: displayName },
        ]}
      />
      <main className="container mx-auto p-4 md:p-8">
        <header className="mb-6">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            {displayName} Lok Sabha Election Result 2024
          </h1>
          <p className="text-gray-600">Parliamentary Constituency · India</p>
        </header>

        <article>
          <p className="text-lg mb-6 leading-relaxed">
            In the 2024 Lok Sabha elections, <strong>{displayName}</strong> parliamentary
            constituency elected <strong>{toTitleCase(matchedResult.leadingCandidate)}</strong> from{" "}
            <strong>{matchedResult.leadingParty}</strong> as the winning candidate.{" "}
            {toTitleCase(matchedResult.trailingCandidate)} of {matchedResult.trailingParty}{" "}
            secured the second position with a victory margin of{" "}
            <strong>{formatNumber(matchedResult.margin)} votes</strong>.
          </p>

          {/* Winner and Runner-up Cards */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-400 rounded-xl p-6">
              <div className="flex items-center mb-4">
                <svg
                  className="w-8 h-8 text-green-600 mr-3"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                <h2 className="text-2xl font-bold text-green-800">Winner</h2>
              </div>
              <div className="mb-2">
                <div className="text-2xl font-bold text-gray-900 mb-1">
                  {toTitleCase(matchedResult.leadingCandidate)}
                </div>
                <div className="text-lg font-semibold text-green-700 mb-2">
                  {matchedResult.leadingParty}
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700 font-medium">Status</span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    matchedResult.status === "Result Declared"
                      ? "bg-green-100 text-green-800"
                      : "bg-orange-100 text-orange-800"
                  }`}
                >
                  {matchedResult.status}
                </span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-gray-50 to-slate-50 border-2 border-gray-300 rounded-xl p-6">
              <div className="flex items-center mb-4">
                <svg
                  className="w-8 h-8 text-gray-600 mr-3"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3.586L7.707 9.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 10.586V7z"
                    clipRule="evenodd"
                  />
                </svg>
                <h2 className="text-2xl font-bold text-gray-700">Runner-up</h2>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900 mb-1">
                  {toTitleCase(matchedResult.trailingCandidate)}
                </div>
                <div className="text-lg font-semibold text-gray-700 mb-2">
                  {matchedResult.trailingParty}
                </div>
              </div>
            </div>
          </section>

          {/* Victory Margin */}
          {matchedResult.margin && (
            <section className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
              <h2 className="text-xl font-bold mb-3">Victory Margin</h2>
              <div className="text-sm text-gray-600 mb-1">Votes</div>
              <div className="text-3xl font-bold text-blue-600">
                {formatNumber(matchedResult.margin)}
              </div>
            </section>
          )}

          <p className="text-sm text-gray-600 mb-6">
            Source: Election Commission of India results, published through the public
            election data feed. See the{" "}
            <a
              href={ECI_RESULTS_URL}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="text-blue-600 underline"
            >
              official ECI results portal
            </a>{" "}
            for the primary record. Explore the{" "}
            <Link href="/loksabha_result_2024" className="text-blue-600 underline">
              Lok Sabha 2024 constituency-wise results
            </Link>{" "}
            for all seats.
          </p>
        </article>

        {/* Vote Share Details */}
        {voteShareData.length > 0 && (
          <section className="mb-8">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
              <div className="bg-gradient-to-r from-gray-800 to-gray-700 text-white px-8 py-6">
                <h2 className="text-2xl font-bold">All Candidates Performance</h2>
              </div>
              <div className="p-8">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Candidate
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Party
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                          Votes
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                          Vote %
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {voteShareData.map((candidate, idx) => (
                        <tr
                          key={idx}
                          className={
                            idx === 0 ? "bg-green-50" : idx === 1 ? "bg-gray-50" : ""
                          }
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="font-semibold text-gray-900">
                              {toTitleCase(candidate.name)}
                            </div>
                            {candidate.lead && (
                              <div className="text-sm text-green-600 font-medium">
                                Lead: {candidate.lead}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-900">{candidate.party}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right font-medium text-gray-900">
                            {candidate.votes}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right font-bold text-blue-600">
                            {candidate.voteShare}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-8">
                  <h3 className="text-lg font-bold mb-4 text-gray-800">
                    Vote Share Distribution
                  </h3>
                  <div className="space-y-4">
                    {voteShareData.slice(0, 10).map((candidate, idx) => (
                      <div key={idx}>
                        <div className="flex justify-between items-center mb-2">
                          <div className="flex-1">
                            <span className="font-semibold">{toTitleCase(candidate.name)}</span>
                            <span className="text-sm text-gray-600 ml-2">
                              ({candidate.party.split(" ").slice(0, 3).join(" ")})
                            </span>
                          </div>
                          <span className="font-bold text-lg ml-4">{candidate.voteShare}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div
                            className={`h-3 rounded-full ${
                              idx === 0
                                ? "bg-green-600"
                                : idx === 1
                                ? "bg-gray-500"
                                : "bg-blue-400"
                            }`}
                            style={{ width: candidate.voteShare }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </>
  );
}

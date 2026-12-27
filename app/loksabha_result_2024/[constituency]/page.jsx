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
import insightsData from "@/app/data/loksabha-2024-insights.json";

export const revalidate = 3600;
export const dynamicParams = true;

const ECI_RESULTS_URL = "https://results.eci.gov.in/";

function formatNumber(value) {
  if (typeof value === "number") return value.toLocaleString("en-IN");
  const numeric = Number(String(value ?? "").replace(/,/g, ""));
  return Number.isFinite(numeric) ? numeric.toLocaleString("en-IN") : String(value ?? "");
}

function formatPercent(value) {
  return typeof value === "number" ? `${value.toFixed(2)}%` : "—";
}

function cleanName(value = "") {
  return String(value).replace(/\s+/g, " ").trim();
}

function findConstituency(results, param) {
  const name = decodeSlugParam(param).toLowerCase();
  return results.find((result) => result.constituency?.toLowerCase() === name);
}

function findInsights(constituencyName) {
  if (!constituencyName) return null;
  return insightsData[loksabhaSlug(constituencyName)] || null;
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

  const insights = findInsights(result.constituency);
  const displayName = toTitleCase(result.constituency);
  const winner = insights
    ? insights.candidates[0]
    : { name: toTitleCase(cleanName(result.leadingCandidate || "")), party: cleanName(result.leadingParty || "") };
  const runnerUp = insights
    ? insights.candidates[1]
    : { name: toTitleCase(cleanName(result.trailingCandidate || "")), party: cleanName(result.trailingParty || "") };
  const margin = insights
    ? formatNumber(winner.votes - runnerUp.votes)
    : formatNumber(result.margin);
  const canonicalPath = loksabhaConstituencyPath(result.constituency);
  const title = insights
    ? `${displayName} Lok Sabha Election Result 2024: Winner, Votes, Margin & Turnout`
    : `${displayName} Lok Sabha Election Result 2024: Winner, Votes & Margin`;
  const description = insights
    ? `${displayName} Lok Sabha election result 2024: ${winner.name} (${winner.party}) won by ${margin} votes. Candidate-wise votes, turnout, 2019 and 2014 results and assembly segments.`
    : `${displayName} Lok Sabha election result 2024: ${winner.name} (${winner.party}) won by ${margin} votes over ${runnerUp.name} (${runnerUp.party}). View the winner, runner-up and victory margin.`;
  const image = ogImageUrl({
    title: `${displayName} Lok Sabha Result 2024`,
    subtitle: `${winner.name} (${winner.party}) won by ${margin} votes`,
  });
  const keywords = [
    `${displayName} Lok Sabha result 2024`,
    `${displayName} election winner 2024`,
    `${displayName} MP name`,
    `${winner.name} total votes`,
    `${displayName} election victory margin`,
    `${displayName} election candidate list`,
    `${displayName} Lok Sabha vote share`,
  ];
  if (insights) {
    keywords.push(
      `${displayName} Lok Sabha turnout 2024`,
      `${displayName} 2019 election result`,
      `${displayName} 2014 election result`,
      `${displayName} assembly segments`
    );
  }

  return buildMetadata({
    title,
    description,
    path: canonicalPath,
    image,
    type: "article",
    publishedTime: "2024-06-04T00:00:00+05:30",
    modifiedTime: "2024-06-08T00:00:00+05:30",
    keywords,
  });
}

function generateStructuredData(constituencyName, result, canonicalPath, insights) {
  const url = `${SITE_URL}${canonicalPath}`;
  const winnerName = insights
    ? insights.candidates[0].name
    : toTitleCase(cleanName(result.leadingCandidate || ""));
  const winnerParty = insights
    ? insights.candidates[0].party
    : cleanName(result.leadingParty || "");
  const description = insights
    ? `${constituencyName} Lok Sabha election result 2024 including winner ${winnerName} (${winnerParty}), candidate-wise votes, turnout, 2019 and 2014 results and assembly segments.`
    : `Complete 2024 Lok Sabha election result for ${constituencyName} parliamentary constituency including winner ${winnerName} (${winnerParty}) and victory margin.`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: `${constituencyName} Lok Sabha Election Result 2024`,
        description,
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
  const insights = findInsights(matchedResult.constituency);
  const structuredData = generateStructuredData(displayName, matchedResult, canonicalPath, insights);

  const winner = insights
    ? insights.candidates[0]
    : {
        name: toTitleCase(cleanName(matchedResult.leadingCandidate || "")),
        party: cleanName(matchedResult.leadingParty || ""),
      };
  const runnerUp = insights
    ? insights.candidates[1]
    : {
        name: toTitleCase(cleanName(matchedResult.trailingCandidate || "")),
        party: cleanName(matchedResult.trailingParty || ""),
      };
  const marginVotes = insights
    ? winner.votes - runnerUp.votes
    : Number(String(matchedResult.margin ?? "").replace(/,/g, ""));
  const subtitle = insights
    ? `Parliamentary Constituency · ${insights.state}${
        insights.reserved && insights.reserved !== "General"
          ? ` · ${insights.reserved} reserved`
          : ""
      }`
    : "Parliamentary Constituency · India";
  const isUttarPradesh = insights?.stateSlug === "uttar-pradesh";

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
          <p className="text-gray-600">{subtitle}</p>
        </header>

        <article>
          <section className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Quick answer</h2>
            {insights ? (
              <p className="text-lg leading-relaxed text-gray-900">
                <strong>{winner.name}</strong> of <strong>{winner.party}</strong> won the{" "}
                <strong>{displayName}</strong> Lok Sabha seat in 2024 with{" "}
                <strong>{formatNumber(winner.votes)} votes</strong> ({formatPercent(winner.pct)}).{" "}
                <strong>{runnerUp.name}</strong> of <strong>{runnerUp.party}</strong> finished
                second, <strong>{formatNumber(marginVotes)} votes</strong> behind. Turnout was{" "}
                <strong>{formatPercent(insights.turnout.pct)}</strong>.
              </p>
            ) : (
              <p className="text-lg leading-relaxed text-gray-900">
                In the 2024 Lok Sabha election, <strong>{displayName}</strong> parliamentary
                constituency elected <strong>{winner.name}</strong> of{" "}
                <strong>{winner.party}</strong>. <strong>{runnerUp.name}</strong> of{" "}
                <strong>{runnerUp.party}</strong> finished second,{" "}
                <strong>{formatNumber(matchedResult.margin)} votes</strong> behind.
              </p>
            )}
          </section>

          <section
            className={`grid gap-6 mb-8 ${
              insights
                ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
                : "grid-cols-1 md:grid-cols-2"
            }`}
          >
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-400 rounded-xl p-6">
              <div className="text-sm font-semibold uppercase tracking-wide text-green-700 mb-2">
                Winner
              </div>
              <div className="text-xl font-bold text-gray-900 mb-1">{winner.name}</div>
              <div className="text-sm font-semibold text-green-700 mb-3">{winner.party}</div>
              {insights && (
                <dl className="text-sm text-gray-700 space-y-1 border-t border-green-200 pt-3">
                  <div className="flex justify-between gap-2">
                    <dt>Votes</dt>
                    <dd className="font-semibold text-gray-900">{formatNumber(winner.votes)}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt>Vote share</dt>
                    <dd className="font-semibold text-gray-900">{formatPercent(winner.pct)}</dd>
                  </div>
                </dl>
              )}
            </div>

            <div className="bg-gradient-to-br from-gray-50 to-slate-50 border-2 border-gray-300 rounded-xl p-6">
              <div className="text-sm font-semibold uppercase tracking-wide text-gray-600 mb-2">
                Runner-up
              </div>
              <div className="text-xl font-bold text-gray-900 mb-1">{runnerUp.name}</div>
              <div className="text-sm font-semibold text-gray-700 mb-3">{runnerUp.party}</div>
              {insights && (
                <dl className="text-sm text-gray-700 space-y-1 border-t border-gray-200 pt-3">
                  <div className="flex justify-between gap-2">
                    <dt>Votes</dt>
                    <dd className="font-semibold text-gray-900">{formatNumber(runnerUp.votes)}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt>Vote share</dt>
                    <dd className="font-semibold text-gray-900">{formatPercent(runnerUp.pct)}</dd>
                  </div>
                </dl>
              )}
            </div>

            {insights && (
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-300 rounded-xl p-6">
                <div className="text-sm font-semibold uppercase tracking-wide text-blue-700 mb-2">
                  Victory margin
                </div>
                <div className="text-3xl font-bold text-blue-700 mb-1">
                  {formatNumber(marginVotes)}
                </div>
                <div className="text-sm text-gray-600">
                  votes ahead of {runnerUp.name}
                </div>
              </div>
            )}

            {insights && (
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-300 rounded-xl p-6">
                <div className="text-sm font-semibold uppercase tracking-wide text-amber-700 mb-2">
                  Turnout
                </div>
                <div className="text-3xl font-bold text-amber-700 mb-1">
                  {formatPercent(insights.turnout.pct)}
                </div>
                <div className="text-sm text-gray-600">
                  {formatNumber(insights.turnout.votes)} votes polled
                </div>
              </div>
            )}
          </section>

          {!insights && matchedResult.margin && (
            <section className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
              <h2 className="text-xl font-bold mb-3">Victory Margin</h2>
              <div className="text-sm text-gray-600 mb-1">Votes</div>
              <div className="text-3xl font-bold text-blue-600">
                {formatNumber(matchedResult.margin)}
              </div>
            </section>
          )}
        </article>

        {insights && (
          <>
            <section className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden mb-8">
              <div className="px-6 md:px-8 py-5 border-b border-gray-100">
                <h2 className="text-2xl font-bold text-gray-900">
                  2024 {displayName} candidate-wise votes
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  All {insights.candidates.length} candidates, ordered by votes. Vote share is
                  calculated from the votes shown for all candidates, including NOTA.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-4 md:px-6 py-3 text-left font-semibold text-gray-600">
                        #
                      </th>
                      <th scope="col" className="px-4 md:px-6 py-3 text-left font-semibold text-gray-600">
                        Candidate
                      </th>
                      <th scope="col" className="px-4 md:px-6 py-3 text-left font-semibold text-gray-600">
                        Party
                      </th>
                      <th scope="col" className="px-4 md:px-6 py-3 text-right font-semibold text-gray-600">
                        Votes
                      </th>
                      <th scope="col" className="px-4 md:px-6 py-3 text-right font-semibold text-gray-600">
                        Vote share
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {insights.candidates.map((candidate, index) => (
                      <tr
                        key={`${candidate.name}-${index}`}
                        className={
                          index === 0
                            ? "bg-green-50"
                            : index === 1
                              ? "bg-gray-50"
                              : "bg-white"
                        }
                      >
                        <td className="px-4 md:px-6 py-3 text-gray-500">{index + 1}</td>
                        <td className="px-4 md:px-6 py-3">
                          <div className="font-semibold text-gray-900">{candidate.name}</div>
                          {index === 0 && (
                            <span className="inline-block mt-1 px-2 py-0.5 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                              Winner
                            </span>
                          )}
                          {index === 1 && (
                            <span className="inline-block mt-1 px-2 py-0.5 text-xs font-semibold rounded-full bg-gray-200 text-gray-700">
                              Runner-up
                            </span>
                          )}
                        </td>
                        <td className="px-4 md:px-6 py-3 text-gray-700">{candidate.party}</td>
                        <td className="px-4 md:px-6 py-3 text-right font-medium text-gray-900 whitespace-nowrap">
                          {formatNumber(candidate.votes)}
                        </td>
                        <td className="px-4 md:px-6 py-3 text-right whitespace-nowrap">
                          <div className="font-bold text-blue-700">
                            {formatPercent(candidate.pct)}
                          </div>
                          <div
                            className="mt-1 ml-auto h-1.5 w-20 rounded-full bg-gray-200 overflow-hidden"
                            aria-hidden="true"
                          >
                            <div
                              className={`h-full rounded-full ${
                                index === 0
                                  ? "bg-green-600"
                                  : index === 1
                                    ? "bg-gray-500"
                                    : "bg-blue-400"
                              }`}
                              style={{ width: `${Math.min(100, candidate.pct)}%` }}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden mb-8">
              <div className="px-6 md:px-8 py-5 border-b border-gray-100">
                <h2 className="text-2xl font-bold text-gray-900">
                  Past results: 2019 and 2014
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Earlier Lok Sabha results for {displayName}. Margin is winner votes minus
                  runner-up votes.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-4 md:px-6 py-3 text-left font-semibold text-gray-600">
                        Year
                      </th>
                      <th scope="col" className="px-4 md:px-6 py-3 text-left font-semibold text-gray-600">
                        Winner
                      </th>
                      <th scope="col" className="px-4 md:px-6 py-3 text-left font-semibold text-gray-600">
                        Runner-up
                      </th>
                      <th scope="col" className="px-4 md:px-6 py-3 text-right font-semibold text-gray-600">
                        Margin
                      </th>
                      <th scope="col" className="px-4 md:px-6 py-3 text-right font-semibold text-gray-600">
                        Turnout
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {insights.past.map((row) => (
                      <tr key={row.year} className="bg-white">
                        <td className="px-4 md:px-6 py-4 font-bold text-gray-900">{row.year}</td>
                        <td className="px-4 md:px-6 py-4">
                          <div className="font-semibold text-gray-900">{row.winner.name}</div>
                          <div className="text-xs text-gray-600">{row.winner.party}</div>
                          <div className="text-xs text-gray-500 mt-1">
                            {formatNumber(row.winner.votes)} votes · {formatPercent(row.winner.pct)}
                          </div>
                        </td>
                        <td className="px-4 md:px-6 py-4">
                          <div className="font-semibold text-gray-900">{row.runnerUp.name}</div>
                          <div className="text-xs text-gray-600">{row.runnerUp.party}</div>
                          <div className="text-xs text-gray-500 mt-1">
                            {formatNumber(row.runnerUp.votes)} votes ·{" "}
                            {formatPercent(row.runnerUp.pct)}
                          </div>
                        </td>
                        <td className="px-4 md:px-6 py-4 text-right font-semibold text-gray-900 whitespace-nowrap">
                          {formatNumber(row.margin)}
                        </td>
                        <td className="px-4 md:px-6 py-4 text-right whitespace-nowrap">
                          <div className="font-semibold text-gray-900">
                            {formatPercent(row.turnout.pct)}
                          </div>
                          {row.turnout.votes && (
                            <div className="text-xs text-gray-500">
                              {formatNumber(row.turnout.votes)} votes
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden mb-8">
              <div className="px-6 md:px-8 py-5 border-b border-gray-100">
                <h2 className="text-2xl font-bold text-gray-900">
                  Assembly segments in {displayName}
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  {displayName} Lok Sabha constituency comprises{" "}
                  {insights.assemblySegments.length} assembly segments.
                  {isUttarPradesh
                    ? " Segment names link to the 2022 result in the Uttar Pradesh 2027 assembly hub."
                    : ""}
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-4 md:px-6 py-3 text-left font-semibold text-gray-600">
                        #
                      </th>
                      <th scope="col" className="px-4 md:px-6 py-3 text-left font-semibold text-gray-600">
                        Assembly constituency
                      </th>
                      <th scope="col" className="px-4 md:px-6 py-3 text-left font-semibold text-gray-600">
                        District
                      </th>
                      <th scope="col" className="px-4 md:px-6 py-3 text-left font-semibold text-gray-600">
                        Reserved
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {insights.assemblySegments.map((segment) => (
                      <tr key={segment.no} className="bg-white">
                        <td className="px-4 md:px-6 py-3 text-gray-500">{segment.no}</td>
                        <td className="px-4 md:px-6 py-3 font-medium text-gray-900 whitespace-nowrap">
                          {isUttarPradesh ? (
                            <Link
                              href={`/assembly/uttar-pradesh/2027#seat-${segment.no}`}
                              className="text-blue-700 hover:underline"
                            >
                              {segment.name}
                            </Link>
                          ) : (
                            segment.name
                          )}
                        </td>
                        <td className="px-4 md:px-6 py-3 text-gray-600 whitespace-nowrap">
                          {segment.district}
                        </td>
                        <td className="px-4 md:px-6 py-3 text-gray-600">{segment.reserved}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-1">
                Nearby Lok Sabha constituencies
              </h2>
              <p className="text-sm text-gray-600 mb-4">
                These neighbouring seats also went to the polls in 2024.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {insights.nearby.map((seat) => (
                  <Link
                    key={seat.slug}
                    href={`/loksabha_result_2024/${seat.slug}`}
                    className="block bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:border-blue-400 hover:shadow-md transition"
                  >
                    <div className="font-bold text-lg text-blue-800 mb-1">
                      {seat.constituency}
                    </div>
                    <div className="text-sm text-gray-700">
                      <span className="font-semibold">{seat.winner}</span> ({seat.party}) won
                    </div>
                    <div className="text-xs text-gray-500 mt-2">
                      2024 margin: {formatNumber(seat.margin)} votes
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            <section className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 md:p-8 mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-3">More election data</h2>
              <div className="flex flex-wrap gap-3 text-sm">
                <Link
                  href="/loksabha_result_2024"
                  className="px-4 py-2 rounded-lg bg-gray-50 hover:bg-blue-50 text-blue-700 font-medium border border-gray-200"
                >
                  All Lok Sabha 2024 results
                </Link>
                {isUttarPradesh && (
                  <Link
                    href="/assembly/uttar-pradesh/2027"
                    className="px-4 py-2 rounded-lg bg-gray-50 hover:bg-blue-50 text-blue-700 font-medium border border-gray-200"
                  >
                    Uttar Pradesh Assembly 2027
                  </Link>
                )}
                <Link
                  href="/assembly"
                  className="px-4 py-2 rounded-lg bg-gray-50 hover:bg-blue-50 text-blue-700 font-medium border border-gray-200"
                >
                  Assembly 2027 hubs
                </Link>
                <Link
                  href="/stateresults"
                  className="px-4 py-2 rounded-lg bg-gray-50 hover:bg-blue-50 text-blue-700 font-medium border border-gray-200"
                >
                  State election results
                </Link>
              </div>
            </section>
          </>
        )}

        <section className="bg-gray-50 border border-gray-200 rounded-xl p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-3">Sources and notes</h2>
          {insights ? (
            <ul className="list-disc pl-5 space-y-2 text-sm text-gray-700">
              <li>
                2024 winner, runner-up and victory margin: Election Commission of India (ECI)
                results, cross-checked with The Hindu 2024 results data. See the{" "}
                <a
                  href={ECI_RESULTS_URL}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="text-blue-600 underline"
                >
                  official ECI results portal
                </a>{" "}
                for the primary record.
              </li>
              <li>
                2024 candidate-wise votes and vote share: ECI candidate-wise results, published on{" "}
                <a
                  href={insights.oneindiaUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="text-blue-600 underline"
                >
                  OneIndia
                </a>
                . NOTA is included as a row.
              </li>
              <li>
                2019 and 2014 results, turnout and assembly segments:{" "}
                <a
                  href={insights.wikipediaUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="text-blue-600 underline"
                >
                  Wikipedia constituency page
                </a>
                , which cites ECI results. Margin is winner votes minus runner-up votes.
              </li>
              <li>
                Nearby seats and their 2024 winners: The Hindu 2024 Lok Sabha results data.
              </li>
              <li>
                Explore the{" "}
                <Link href="/loksabha_result_2024" className="text-blue-600 underline">
                  Lok Sabha 2024 constituency-wise results
                </Link>{" "}
                for all seats.
              </li>
            </ul>
          ) : (
            <p className="text-sm text-gray-700">
              Source: Election Commission of India results, published through the public election
              data feed. See the{" "}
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
          )}
        </section>
      </main>
    </>
  );
}

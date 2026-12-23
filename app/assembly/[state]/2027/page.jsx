import { notFound } from "next/navigation";
import Link from "next/link";
import { SITE_URL, SITE_NAME } from "@/app/lib/site";
import { buildMetadata, ogImageUrl } from "@/app/lib/metadata";
import {
  ASSEMBLY_LIST,
  ASSEMBLY_YEAR,
  assemblyStatePath,
  getAssemblyState,
  formatNumber,
  formatPercent,
} from "@/app/lib/assembly";
import Breadcrumbs from "@/components/Breadcrumbs";

export const dynamicParams = false;

export function generateStaticParams() {
  return ASSEMBLY_LIST.map((state) => ({ state: state.stateSlug }));
}

function titleFor(state) {
  return `${state.abbr === "UP" ? "UP" : state.state} Assembly Election 2027: All ${state.seats} Seats, 2022 Results | India Elects`;
}

function descriptionFor(state) {
  return `${state.state} Assembly Election 2027: all ${state.seats} seats with 2022 winner, party, margin and turnout, plus party-wise 2022 results.`;
}

function seatSummaryFor(state) {
  const hasTurnout = state.constituencies.some((c) => c.turnout != null);
  return hasTurnout
    ? `All ${state.seats} assembly seats, with the ${state.previous.year} winner, party, margin and turnout for each constituency.`
    : `All ${state.seats} assembly seats, with the ${state.previous.year} winner, party and margin for each constituency, and the state turnout.`;
}

export async function generateMetadata({ params }) {
  const { state: stateSlug } = await params;
  const state = getAssemblyState(stateSlug);
  if (!state) {
    return { robots: { index: false, follow: true } };
  }
  const path = assemblyStatePath(state.stateSlug);
  return buildMetadata({
    title: titleFor(state),
    description: descriptionFor(state),
    path,
    image: ogImageUrl({
      title: `${state.state} Assembly Election 2027`,
      subtitle: `${state.seats} seats · 2022 results and 2027 seat list`,
    }),
    keywords: [
      `${state.state} assembly election 2027`,
      `${state.state} 2027 election`,
      `${state.state} assembly seats 2027`,
      `${state.state} 2022 assembly results`,
      `${state.state} MLA list 2022`,
      `${state.state} assembly constituency list`,
    ],
  });
}

function buildSchema(state, path) {
  const url = `${SITE_URL}${path}`;
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#webpage`,
    url,
    name: `${state.state} Assembly Election 2027`,
    description: descriptionFor(state),
    inLanguage: "en-IN",
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
    about: {
      "@type": "AdministrativeArea",
      name: state.state,
      containedInPlace: { "@type": "Country", name: "India" },
    },
    mainEntity: {
      "@type": "ItemList",
      name: `Constituencies of the ${state.state} Legislative Assembly`,
      numberOfItems: state.seats,
      itemListElement: state.constituencies.map((c) => ({
        "@type": "ListItem",
        position: c.no,
        name: `${c.name} Assembly constituency`,
        url: `${url}#seat-${c.no}`,
      })),
    },
  };
}

export default async function AssemblyStatePage({ params }) {
  const { state: stateSlug } = await params;
  const state = getAssemblyState(stateSlug);
  if (!state) notFound();

  const path = assemblyStatePath(state.stateSlug);
  const { previous } = state;
  const hasTurnout = state.constituencies.some((c) => c.turnout != null);
  const parties = [...state.parties].sort(
    (a, b) => b.seats - a.seats || b.voteShare - a.voteShare
  );
  const otherHubs = ASSEMBLY_LIST.filter(
    (item) => item.stateSlug !== state.stateSlug
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildSchema(state, path)) }}
      />
      <Breadcrumbs
        path={path}
        items={[
          { name: "Home", href: "/" },
          { name: "Assembly 2027", href: "/assembly" },
          { name: `${state.state} ${ASSEMBLY_YEAR}` },
        ]}
      />
      <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <header className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
          <div className="container mx-auto px-4 py-10 md:py-14">
            <div className="flex flex-wrap items-center gap-2 mb-4 text-xs font-semibold">
              <span className="bg-white/15 px-3 py-1 rounded-full">
                {ASSEMBLY_YEAR} election
              </span>
              <span className="bg-white/15 px-3 py-1 rounded-full">
                Schedule not announced
              </span>
              <span className="bg-white/15 px-3 py-1 rounded-full">
                Results below: {previous.year}
              </span>
            </div>
            <h1 className="text-3xl md:text-5xl font-bold mb-3">
              {state.state} Assembly Election {ASSEMBLY_YEAR}
            </h1>
            <p className="text-lg text-blue-100 max-w-3xl">
              {seatSummaryFor(state)}
            </p>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8 md:py-12">
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <div className="text-sm text-gray-500">Assembly seats</div>
              <div className="text-3xl font-bold text-gray-900">{state.seats}</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <div className="text-sm text-gray-500">Majority mark</div>
              <div className="text-3xl font-bold text-gray-900">{state.majority}</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <div className="text-sm text-gray-500">
                Largest party in {previous.year}
              </div>
              <div className="text-3xl font-bold text-gray-900">
                {previous.largestParty}
              </div>
              <div className="text-sm text-gray-600">
                {previous.largestPartySeats} seats
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <div className="text-sm text-gray-500">
                {previous.year} turnout
              </div>
              <div className="text-3xl font-bold text-gray-900">
                {formatPercent(previous.turnoutPct)}
              </div>
              <div className="text-sm text-gray-600">ECI figure</div>
            </div>
          </section>

          <article className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 md:p-8 mb-8">
            <p className="text-lg leading-relaxed text-gray-800">
              The next <strong>{state.state} Legislative Assembly election</strong>{" "}
              is expected in {ASSEMBLY_YEAR} to elect all {state.seats} members.
              The Election Commission of India has not announced the poll
              schedule, and candidate lists for {ASSEMBLY_YEAR} are not published
              yet.
            </p>
            <p className="mt-4 leading-relaxed text-gray-700">
              In {previous.year}, polling was held on {previous.pollDates} and
              results were declared on {previous.resultDate}.{" "}
              <strong>{previous.largestParty}</strong> won the most seats (
              {previous.largestPartySeats} of {state.seats}). The state turnout
              was {formatPercent(previous.turnoutPct)}.
            </p>
          </article>

          <section className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden mb-8">
            <div className="px-6 md:px-8 py-5 border-b border-gray-100">
              <h2 className="text-2xl font-bold text-gray-900">
                {previous.year} party-wise performance
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Seats won and vote share for parties that won seats in{" "}
                {previous.year}. Vote shares are rounded to two decimal places.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left font-semibold text-gray-600">
                      Party
                    </th>
                    <th className="px-6 py-3 text-right font-semibold text-gray-600">
                      Seats won
                    </th>
                    <th className="px-6 py-3 text-right font-semibold text-gray-600">
                      Vote share
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {parties.map((party) => (
                    <tr key={party.abbr}>
                      <td className="px-6 py-3 text-gray-900">
                        <span className="font-semibold">{party.abbr}</span>
                        <span className="text-gray-600"> · {party.party}</span>
                      </td>
                      <td className="px-6 py-3 text-right font-semibold text-gray-900">
                        {party.seats}
                      </td>
                      <td className="px-6 py-3 text-right text-gray-700">
                        {party.voteShare.toFixed(2)}%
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
                {state.state} Assembly Election {previous.year} results by
                constituency
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                All {state.seats} constituencies in seat-number order. Table can
                be scrolled sideways on small screens.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">
                      #
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">
                      Constituency
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">
                      District
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">
                      Type
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">
                      {previous.year} Winner
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">
                      Party
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">
                      Runner-up
                    </th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-600">
                      Margin
                    </th>
                    {hasTurnout && (
                      <th className="px-4 py-3 text-right font-semibold text-gray-600">
                        Turnout
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {state.constituencies.map((c) => (
                    <tr
                      key={c.no}
                      id={`seat-${c.no}`}
                      className="hover:bg-blue-50/60 scroll-mt-24"
                    >
                      <td className="px-4 py-2.5 text-gray-500">{c.no}</td>
                      <td className="px-4 py-2.5 font-medium text-gray-900 whitespace-nowrap">
                        {c.name}
                      </td>
                      <td className="px-4 py-2.5 text-gray-600 whitespace-nowrap">
                        {c.district}
                      </td>
                      <td className="px-4 py-2.5 text-gray-500">{c.reserved}</td>
                      <td className="px-4 py-2.5 text-gray-900">{c.winner}</td>
                      <td className="px-4 py-2.5">
                        <span className="font-semibold text-blue-700">
                          {c.party}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-gray-600">
                        {c.runnerUp}{" "}
                        <span className="text-gray-500">({c.runnerUpParty})</span>
                      </td>
                      <td className="px-4 py-2.5 text-right text-gray-900 whitespace-nowrap">
                        {formatNumber(c.margin)}
                        {typeof c.marginPct === "number" && (
                          <span className="block text-xs text-gray-500">
                            {c.marginPct.toFixed(2)}%
                          </span>
                        )}
                      </td>
                      {hasTurnout && (
                        <td className="px-4 py-2.5 text-right text-gray-700 whitespace-nowrap">
                          {c.turnout != null ? formatPercent(c.turnout) : "—"}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 md:p-8 mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Source and notes
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-sm text-gray-700">
              <li>
                Constituency results: {state.source.results}. See the{" "}
                <a
                  href={state.source.primarySourceUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="text-blue-600 underline"
                >
                  official ECI statistical report
                </a>{" "}
                for the primary record.
              </li>
              <li>
                Party vote share: {state.source.partyVoteShare}.{" "}
                <a
                  href={state.source.partyVoteShareUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="text-blue-600 underline"
                >
                  View the compiled results
                </a>
                .
              </li>
              {state.source.constituencyList && (
                <li>
                  Seat list, districts and reservation:{" "}
                  {state.source.constituencyList}.
                </li>
              )}
              {state.source.turnoutSource && (
                <li>Turnout: {state.source.turnoutSource}.</li>
              )}
              <li>
                Turnout per seat is the share of electors who voted. A dash means
                the figure is not published in this table. Margin is the
                winner&apos;s votes minus the runner-up&apos;s votes.
              </li>
              <li>
                Data compiled on {state.source.accessed}. The {ASSEMBLY_YEAR}{" "}
                election schedule and candidate lists are not yet announced.
              </li>
            </ul>
          </section>

          <section className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 md:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              More election data
            </h2>
            <div className="flex flex-wrap gap-3 text-sm">
              <Link
                href="/assembly"
                className="px-4 py-2 rounded-lg bg-gray-50 hover:bg-blue-50 text-blue-700 font-medium border border-gray-200"
              >
                All 2027 assembly hubs
              </Link>
              {otherHubs.map((item) => (
                <Link
                  key={item.stateSlug}
                  href={assemblyStatePath(item.stateSlug)}
                  className="px-4 py-2 rounded-lg bg-gray-50 hover:bg-blue-50 text-blue-700 font-medium border border-gray-200"
                >
                  {item.state} Assembly 2027
                </Link>
              ))}
              <Link
                href="/stateresults"
                className="px-4 py-2 rounded-lg bg-gray-50 hover:bg-blue-50 text-blue-700 font-medium border border-gray-200"
              >
                State election results
              </Link>
              <Link
                href="/loksabha_result_2024"
                className="px-4 py-2 rounded-lg bg-gray-50 hover:bg-blue-50 text-blue-700 font-medium border border-gray-200"
              >
                Lok Sabha 2024 results
              </Link>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

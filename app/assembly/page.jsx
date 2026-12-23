import Link from "next/link";
import { SITE_URL, SITE_NAME } from "@/app/lib/site";
import { buildMetadata, ogImageUrl } from "@/app/lib/metadata";
import {
  ASSEMBLY_LIST,
  assemblyStatePath,
  formatPercent,
} from "@/app/lib/assembly";
import Breadcrumbs from "@/components/Breadcrumbs";
import Footer from "@/components/footer";

const PATH = "/assembly";

export const metadata = buildMetadata({
  title: "Assembly Election 2027 Hubs: 5 States, Seat Lists & Results | India Elects",
  description:
    "2027 Assembly election hubs for Uttar Pradesh, Punjab, Manipur, Goa and Uttarakhand: all seats with 2022 winners, margins, turnout and party-wise results.",
  path: PATH,
  image: ogImageUrl({
    title: "Assembly Election 2027 Hubs",
    subtitle: "Uttar Pradesh · Punjab · Manipur · Goa · Uttarakhand",
  }),
  keywords: [
    "assembly election 2027",
    "Uttar Pradesh assembly election 2027",
    "Punjab assembly election 2027",
    "Manipur assembly election 2027",
    "2027 assembly seats list",
    "2022 assembly results",
  ],
});

const schema = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Assembly Election 2027 Hubs",
  url: `${SITE_URL}${PATH}`,
  description:
    "2027 Assembly election hubs for Uttar Pradesh, Punjab, Manipur, Goa and Uttarakhand with 2022 constituency-wise results.",
  inLanguage: "en-IN",
  isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
  hasPart: ASSEMBLY_LIST.map((state) => {
    const url = `${SITE_URL}${assemblyStatePath(state.stateSlug)}`;
    return {
      "@type": "WebPage",
      name: `${state.state} Assembly Election 2027`,
      url,
    };
  }),
};

export default function AssemblyIndexPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <Breadcrumbs
        path={PATH}
        items={[{ name: "Home", href: "/" }, { name: "Assembly 2027" }]}
      />
      <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
          <div className="container mx-auto px-4 py-12 md:py-16">
            <h1 className="text-3xl md:text-5xl font-bold mb-4">
              Assembly Election 2027 Hubs
            </h1>
            <p className="text-lg text-blue-100 max-w-3xl">
              Seat lists, 2022 results and party-wise data for the next
              Legislative Assembly elections in Uttar Pradesh, Punjab, Manipur,
              Goa and Uttarakhand.
            </p>
            <p className="mt-4 text-sm text-blue-100">
              The Election Commission of India has not announced the 2027
              election schedule. The results shown here are from the 2022
              elections.
            </p>
          </div>
        </section>

        <div className="container mx-auto px-4 py-10 md:py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ASSEMBLY_LIST.map((state) => (
              <Link
                key={state.stateSlug}
                href={assemblyStatePath(state.stateSlug)}
                className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 overflow-hidden flex flex-col"
              >
                <div className="h-2 bg-gradient-to-r from-blue-500 to-indigo-600" />
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <h2 className="text-2xl font-bold text-gray-900 group-hover:text-blue-700">
                      {state.state}
                    </h2>
                    <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full whitespace-nowrap">
                      2027
                    </span>
                  </div>
                  <p className="text-gray-600 mb-5">
                    {state.seats} assembly seats. List of constituencies with
                    2022 winner, party, margin and turnout.
                  </p>
                  <dl className="grid grid-cols-3 gap-3 text-center mb-5">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <dt className="text-xs text-gray-500">Seats</dt>
                      <dd className="text-lg font-bold text-gray-900">
                        {state.seats}
                      </dd>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <dt className="text-xs text-gray-500">2022 Winner</dt>
                      <dd className="text-lg font-bold text-gray-900">
                        {state.previous.largestParty}
                      </dd>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <dt className="text-xs text-gray-500">2022 Turnout</dt>
                      <dd className="text-lg font-bold text-gray-900">
                        {formatPercent(state.previous.turnoutPct)}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-auto flex items-center text-blue-600 font-semibold">
                    <span>View {state.state} hub</span>
                    <span className="ml-2 group-hover:translate-x-1 transition-transform">
                      →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <section className="mt-10 bg-white rounded-2xl shadow-lg p-6 md:p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              What these hubs cover
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              <li>All assembly constituencies for each state, in seat order.</li>
              <li>
                The 2022 winner, winning party, runner-up, victory margin and
                turnout where published.
              </li>
              <li>2022 party-wise seats and vote share.</li>
              <li>
                The 2027 seat list. Candidate lists and the 2027 poll schedule
                are not published yet.
              </li>
            </ul>
            <p className="mt-4 text-sm text-gray-600">
              You can also explore the{" "}
              <Link
                href="/loksabha_result_2024"
                className="text-blue-600 underline"
              >
                Lok Sabha 2024 results
              </Link>{" "}
              and{" "}
              <Link
                href="/bihar-election-2025"
                className="text-blue-600 underline"
              >
                Bihar 2025 assembly results
              </Link>
              .
            </p>
          </section>
        </div>
        <Footer />
      </main>
    </>
  );
}

import ElectionResults from "@/components/ElectionResults";
import { getLoksabha2024Results } from "@/app/lib/data";
import { buildMetadata } from "@/app/lib/metadata";
import { SITE_URL } from "@/app/lib/site";

export const revalidate = 3600;

export async function generateMetadata({ searchParams }) {
  const { page } = await searchParams;
  const pageNumber = Math.max(1, parseInt(page, 10) || 1);
  const path =
    pageNumber > 1 ? `/loksabha_result_2024?page=${pageNumber}` : "/loksabha_result_2024";
  return buildMetadata({
    title: "Lok Sabha Election Results 2024 - Constituency wise Results | India Elects",
    description:
      "Get constituency wise Lok Sabha election results 2024 with winners, runner-up candidates, victory margins, party-wise results and state-wise tables.",
    path,
    keywords: [
      "Lok Sabha 2024",
      "Lok Sabha election results 2024",
      "constituency wise results",
      "Indian general election 2024",
      "Lok Sabha winners list",
    ],
    image: "/og-image.png",
  });
}

const loksabhaResultsSchema = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Lok Sabha Election Results 2024 - Constituency wise Results",
  description:
    "Constituency-wise results of the Indian Lok Sabha election 2024 with winners, runner up candidates and victory margins.",
  isPartOf: { "@type": "WebSite", name: "India Elects", url: `${SITE_URL}` },
  about: {
    "@type": "Event",
    name: "Indian General Election 2024",
    startDate: "2024-04-19",
    endDate: "2024-06-01",
    location: { "@type": "Country", name: "India" },
  },
};

export default async function ElectionsPage({ searchParams }) {
  const { page } = await searchParams;
  const currentPage = Math.max(1, parseInt(page, 10) || 1);

  let data;
  try {
    data = await getLoksabha2024Results();
  } catch (error) {
    return (
      <div className="container mx-auto p-4 text-red-600">
        Unable to load election data right now. Please try again shortly.
      </div>
    );
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(loksabhaResultsSchema) }}
      />
      <ElectionResults
        results={data}
        page={currentPage}
        basePath="/loksabha_result_2024"
        pageSize={60}
      />
    </>
  );
}

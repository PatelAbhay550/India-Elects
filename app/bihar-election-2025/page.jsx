import BiharElectionResults from "@/components/BiharElectionResults";
import React from "react";
import { SITE_URL } from "@/app/lib/site";
import { buildMetadata } from "@/app/lib/metadata";
import { getBihar2025Candidates } from "@/app/lib/data";

export const revalidate = 3600;

const biharResultsSchema = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Bihar Assembly Election Results 2025 - Constituency wise Results",
  description:
    "Complete constituency-wise results for Bihar Legislative Assembly Election 2025 with detailed candidate information, party performance, and vote statistics.",
  url: `${SITE_URL}/bihar-election-2025`,
  isPartOf: { "@type": "WebSite", name: "India Elects", url: SITE_URL },
  publisher: {
    "@type": "Organization",
    name: "India Elects",
    logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` },
  },
  datePublished: "2025-11-16",
  dateModified: "2025-11-23",
  about: {
    "@type": "Event",
    name: "Bihar Assembly Election 2025",
    startDate: "2025-11-16",
    endDate: "2025-11-16",
    location: {
      "@type": "AdministrativeArea",
      name: "Bihar",
      containedInPlace: { "@type": "Country", name: "India" },
    },
  },
};

export async function generateMetadata({ searchParams }) {
  const { page } = await searchParams;
  const pageNumber = Math.max(1, parseInt(page, 10) || 1);
  const path =
    pageNumber > 1 ? `/bihar-election-2025?page=${pageNumber}` : "/bihar-election-2025";
  return buildMetadata({
    title: "Bihar Assembly Election Results 2025 - Constituency wise Results | India Elects",
    description:
      "Complete constituency-wise results for Bihar Legislative Assembly Election 2025. View winner details, party performance, vote share, and comprehensive election statistics.",
    path,
    type: "article",
    publishedTime: "2025-11-16T00:00:00+05:30",
    modifiedTime: "2025-11-23T00:00:00+05:30",
    keywords: [
      "Bihar Assembly Election 2025",
      "Bihar Election Results",
      "Bihar Legislative Assembly",
      "Constituency wise results",
      "Bihar elections",
      "Bihar Assembly constituencies",
    ],
  });
}

export default async function BiharElection2025Page({ searchParams }) {
  const { page } = await searchParams;
  const currentPage = Math.max(1, parseInt(page, 10) || 1);

  let data;
  try {
    data = await getBihar2025Candidates();
  } catch (error) {
    return (
      <div className="container mx-auto p-4 text-red-600">
        Unable to load Bihar election data right now. Please try again shortly.
      </div>
    );
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(biharResultsSchema) }}
      />
      <BiharElectionResults
        results={data}
        page={currentPage}
        basePath="/bihar-election-2025"
        pageSize={24}
      />
    </>
  );
}

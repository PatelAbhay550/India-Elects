import Summary from "@/components/Summary";
import React from "react";
import { buildMetadata } from "@/app/lib/metadata";
import { getLoksabhaSummary2024 } from "@/app/lib/data";

export const metadata = buildMetadata({
  "title": "Lok Sabha 2024 Election Summary - Party-wise Seats & Vote Share | India Elects",
  "description": "Get the summary of Indian election data 2024, comprehensive information in form of charts and tables.",
  "path": "/Summary"
});
const ElectionsPage = async () => {
  let data;
  let error;

  try {
    data = await getLoksabhaSummary2024();
  } catch (err) {
    error = err.message;
  }

  if (error) {
    return <div className="container mx-auto p-4 text-red-600">{error}</div>;
  }

  return <Summary results={data} />;
};

export default ElectionsPage;

import uttarPradesh from "@/app/data/assembly/uttar-pradesh.json";
import punjab from "@/app/data/assembly/punjab.json";
import manipur from "@/app/data/assembly/manipur.json";
import goa from "@/app/data/assembly/goa.json";
import uttarakhand from "@/app/data/assembly/uttarakhand.json";

// Verified 2022 constituency results and 2027 seat lists for the assembly
// hubs. Source notes live in each data file and are shown on the pages.
export const ASSEMBLY_STATES = {
  "uttar-pradesh": uttarPradesh,
  punjab,
  manipur,
  goa,
  uttarakhand,
};

export const ASSEMBLY_LIST = [uttarPradesh, punjab, manipur, goa, uttarakhand];

export const ASSEMBLY_YEAR = 2027;

export function assemblyPath(stateSlug, year = ASSEMBLY_YEAR) {
  return `/assembly/${stateSlug}/${year}`;
}

export function assemblyStatePath(stateSlug) {
  return `/assembly/${stateSlug}/${ASSEMBLY_YEAR}`;
}

export function getAssemblyState(stateSlug) {
  return ASSEMBLY_STATES[stateSlug] || null;
}

export function formatNumber(value) {
  if (typeof value === "number") return value.toLocaleString("en-IN");
  const numeric = Number(String(value ?? "").replace(/,/g, ""));
  return Number.isFinite(numeric) ? numeric.toLocaleString("en-IN") : "";
}

export function formatPercent(value) {
  return typeof value === "number" ? `${value.toFixed(2)}%` : "";
}

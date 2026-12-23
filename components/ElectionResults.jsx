import React from "react";
import stateListData from "./state-list.json";
import Link from "next/link";
import Pagination from "./Pagination";
import { loksabhaConstituencyPath } from "@/app/lib/site";

const ElectionResults = ({
  results,
  page = 1,
  basePath = "/loksabha_result_2024",
  pageSize = 60,
}) => {
  // Map state codes to state names
  const stateCodeToName = {};
  stateListData.forEach((state) => {
    stateCodeToName[state.STATE_CODE] = state.STATE;
  });

  const stateNameFor = (result) => stateCodeToName[result.stateCode] || "Other";

  // Stable order: state, then constituency name.
  const sortedResults = [...results].sort(
    (a, b) =>
      stateNameFor(a).localeCompare(stateNameFor(b)) ||
      (a.constituency || "").localeCompare(b.constituency || "")
  );

  const totalResults = sortedResults.length;
  const totalPages = Math.max(1, Math.ceil(totalResults / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const pageResults = sortedResults.slice((safePage - 1) * pageSize, safePage * pageSize);
  const totalStates = new Set(sortedResults.map(stateNameFor)).size;

  // Group the current page of results by state
  const groupedResults = {};
  pageResults.forEach((result) => {
    const stateName = stateNameFor(result);
    if (!groupedResults[stateName]) {
      groupedResults[stateName] = [];
    }
    groupedResults[stateName].push(result);
  });
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-xl">
        <div className="container mx-auto px-6 py-8">
          <Link href="/" className="inline-block group">
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-white/20 p-2 rounded-lg group-hover:bg-white/30 transition-all duration-300">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2L2 7v10c0 5.55 3.84 9.74 9 11 5.16-1.26 9-5.45 9-11V7l-10-5z"/>
                </svg>
              </div>
              <h2 className="text-3xl font-bold group-hover:text-blue-100 transition-colors duration-300">
                IndiaElects
              </h2>
            </div>
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <h1 className="text-4xl lg:text-5xl font-bold mb-2">
              Election Results 2024
            </h1>
            <div className="flex items-center space-x-2 bg-white/10 px-4 py-2 rounded-full">
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium">Live Updates</span>
            </div>
          </div>
          <p className="text-blue-100 text-lg mt-2">
            Real-time constituency-wise results across India
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        {Object.keys(groupedResults).length === 0 ? (
          <div className="text-center py-16">
            <div className="bg-white rounded-xl shadow-lg p-8 max-w-md mx-auto">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 15.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">No Results Found</h3>
              <p className="text-gray-600">Election results are not available at this time.</p>
            </div>
          </div>
        ) : (
          <div className="space-y-10">
            {Object.entries(groupedResults).map(([stateName, stateResults]) => (
              <div key={stateName} className="bg-white rounded-2xl shadow-xl overflow-hidden">
                {/* State Header */}
                <div className="bg-gradient-to-r from-gray-800 to-gray-700 text-white px-8 py-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl lg:text-3xl font-bold">{stateName}</h2>
                    <div className="bg-white/20 px-4 py-2 rounded-full">
                      <span className="text-sm font-medium">
                        {stateResults.length} Constituencies
                      </span>
                    </div>
                  </div>
                </div>

                {/* Results Grid */}
                <div className="p-8">
                  <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                    {stateResults.map((result, index) => (
                      <div
                        key={index}
                        className="group bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-xl p-6 hover:shadow-xl hover:border-blue-300 transition-all duration-300 transform hover:-translate-y-1"
                      >
                        {/* Constituency Header */}
                        <div className="border-b border-gray-200 pb-4 mb-4">
                          <Link href={loksabhaConstituencyPath(result.constituency)}>
                            <h3 className="text-xl font-bold text-gray-800 group-hover:text-blue-600 transition-colors duration-300">
                              {result.constituency}
                            </h3>
                          </Link>
                          <div className="flex items-center mt-2">
                            <span
                              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                                result.status === "Result Declared"
                                  ? "bg-green-100 text-green-800"
                                  : "bg-orange-100 text-orange-800"
                              }`}
                            >
                              <div
                                className={`w-2 h-2 rounded-full mr-2 ${
                                  result.status === "Result Declared"
                                    ? "bg-green-400"
                                    : "bg-orange-400"
                                }`}
                              ></div>
                              {result.status}
                            </span>
                          </div>
                        </div>

                        {/* Winner Section */}
                        <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded-r-lg mb-4">
                          <div className="flex items-center mb-2">
                            <svg className="w-5 h-5 text-green-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            <span className="text-sm font-medium text-green-800">Winner</span>
                          </div>
                          <p className="font-semibold text-gray-800 text-lg">
                            {result.leadingCandidate}
                          </p>
                          <p className="text-green-700 font-medium">
                            {result.leadingParty}
                          </p>
                        </div>

                        {/* Runner-up Section */}
                        <div className="bg-gray-50 border-l-4 border-gray-400 p-4 rounded-r-lg mb-4">
                          <div className="flex items-center mb-2">
                            <svg className="w-5 h-5 text-gray-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3.586L7.707 9.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 10.586V7z" clipRule="evenodd" />
                            </svg>
                            <span className="text-sm font-medium text-gray-600">Runner-up</span>
                          </div>
                          <p className="font-semibold text-gray-800">
                            {result.trailingCandidate}
                          </p>
                          <p className="text-gray-600 font-medium">
                            {result.trailingParty}
                          </p>
                        </div>

                        {/* Margin */}
                        <div className="bg-blue-50 p-4 rounded-lg">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-blue-800">Victory Margin</span>
                            <span className="text-xl font-bold text-blue-600">
                              {typeof result.margin === 'number' 
                                ? result.margin.toLocaleString() 
                                : result.margin
                              }
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <Pagination currentPage={safePage} totalPages={totalPages} basePath={basePath} />

        {/* Footer Stats */}
        {totalResults > 0 && (
          <div className="mt-12 bg-white rounded-2xl shadow-xl p-8">
            <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">
              Election Summary
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {totalStates}
                </div>
                <div className="text-blue-800 font-medium">States/UTs</div>
              </div>
              <div className="text-center p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-xl">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {totalResults}
                </div>
                <div className="text-green-800 font-medium">Constituencies</div>
              </div>
              <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl">
                <div className="text-3xl font-bold text-purple-600 mb-2">
                  {sortedResults.filter(result => result.status === "Result Declared").length}
                </div>
                <div className="text-purple-800 font-medium">Results Declared</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ElectionResults;

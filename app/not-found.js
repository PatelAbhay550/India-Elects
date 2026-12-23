import Link from "next/link";

export const metadata = {
  title: "Page Not Found (404) | India Elects",
  description: "The page you requested does not exist on India Elects.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="min-h-[60vh] flex items-center justify-center px-4 py-16">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-lg w-full text-center">
        <p className="text-5xl font-bold text-blue-600 mb-3">404</p>
        <h1 className="text-2xl font-bold text-gray-900 mb-3">Page not found</h1>
        <p className="text-gray-600 mb-6">
          We could not find an election result, constituency, or page at this address.
          Check the spelling of the name, or start again from the homepage.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700"
          >
            Go to homepage
          </Link>
          <Link
            href="/loksabha_result_2024"
            className="border border-blue-600 text-blue-600 px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-50"
          >
            Lok Sabha 2024 results
          </Link>
        </div>
      </div>
    </main>
  );
}

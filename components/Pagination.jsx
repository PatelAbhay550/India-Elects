import Link from "next/link";

// Server-rendered pagination with standard crawlable <a> links.
export default function Pagination({ currentPage = 1, totalPages = 1, basePath = "/" }) {
  if (totalPages <= 1) return null;

  const hrefFor = (page) => (page === 1 ? basePath : `${basePath}?page=${page}`);

  const pages = [];
  for (let page = 1; page <= totalPages; page += 1) {
    pages.push(page);
  }

  const hasPrev = currentPage > 1;
  const hasNext = currentPage < totalPages;
  const linkClass =
    "inline-flex items-center justify-center min-w-[2.5rem] h-10 px-3 rounded-lg border text-sm font-medium transition-colors";

  return (
    <nav aria-label="Pagination" className="mt-8 flex flex-wrap items-center justify-center gap-2">
      {hasPrev ? (
        <Link href={hrefFor(currentPage - 1)} rel="prev" className={`${linkClass} border-gray-300 bg-white text-gray-700 hover:bg-gray-50`}>
          Previous
        </Link>
      ) : (
        <span className={`${linkClass} border-gray-200 bg-gray-100 text-gray-400`} aria-disabled="true">
          Previous
        </span>
      )}

      {pages.map((page) => (
        <Link
          key={page}
          href={hrefFor(page)}
          aria-current={page === currentPage ? "page" : undefined}
          aria-label={`Page ${page}`}
          className={
            page === currentPage
              ? `${linkClass} border-blue-600 bg-blue-600 text-white`
              : `${linkClass} border-gray-300 bg-white text-gray-700 hover:bg-gray-50`
          }
        >
          {page}
        </Link>
      ))}

      {hasNext ? (
        <Link href={hrefFor(currentPage + 1)} rel="next" className={`${linkClass} border-gray-300 bg-white text-gray-700 hover:bg-gray-50`}>
          Next
        </Link>
      ) : (
        <span className={`${linkClass} border-gray-200 bg-gray-100 text-gray-400`} aria-disabled="true">
          Next
        </span>
      )}
    </nav>
  );
}

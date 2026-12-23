import Link from "next/link";
import { breadcrumbListJsonLd } from "@/app/lib/metadata";

// Visible breadcrumb trail with matching BreadcrumbList structured data.
// Pass items as [{ name, href }]; the last item is the current page.
export default function Breadcrumbs({ items = [], path }) {
  if (!items.length) return null;
  const schema = breadcrumbListJsonLd(items, path);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <nav aria-label="Breadcrumb" className="bg-gray-50 border-b border-gray-200">
        <div className="container mx-auto px-4 py-3">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-gray-600">
            {items.map((item, index) => {
              const isLast = index === items.length - 1;
              return (
                <li key={`${item.name}-${index}`} className="flex items-center gap-1">
                  {index > 0 && (
                    <span aria-hidden="true" className="text-gray-400">
                      /
                    </span>
                  )}
                  {isLast || !item.href ? (
                    <span className="text-gray-900 font-medium" aria-current="page">
                      {item.name}
                    </span>
                  ) : (
                    <Link href={item.href} className="hover:text-blue-600">
                      {item.name}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </nav>
    </>
  );
}

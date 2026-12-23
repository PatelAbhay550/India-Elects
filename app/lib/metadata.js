import { SITE_URL, SITE_NAME, absoluteUrl } from "./site";

export const OG_IMAGE_SIZE = { width: 1200, height: 630 };

export function ogImageUrl({ title, subtitle }) {
  const params = new URLSearchParams();
  if (title) params.set("title", title);
  if (subtitle) params.set("subtitle", subtitle);
  return `${SITE_URL}/api/og?${params.toString()}`;
}

// Builds a complete metadata object with a self-referencing canonical URL,
// a 1200x630 social image, and crawl directives for one page.
export function buildMetadata({
  title,
  description,
  path = "/",
  keywords,
  image,
  type = "website",
  publishedTime,
  modifiedTime,
  noindex = false,
  authors,
}) {
  const url = absoluteUrl(path);
  const socialImage = image
    ? absoluteUrl(image)
    : ogImageUrl({ title, subtitle: SITE_NAME });

  const metadata = {
    title,
    description,
    metadataBase: new URL(SITE_URL),
    alternates: {
      canonical: path,
    },
    robots: noindex
      ? { index: false, follow: true }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: "en_IN",
      type,
      images: [
        {
          url: socialImage,
          ...OG_IMAGE_SIZE,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [socialImage],
      site: "@IndiaElects",
      creator: "@IndiaElects",
    },
  };

  if (keywords) metadata.keywords = keywords;
  if (authors) metadata.authors = authors;
  if (type === "article") {
    metadata.openGraph.type = "article";
    if (publishedTime) metadata.openGraph.publishedTime = publishedTime;
    if (modifiedTime) metadata.openGraph.modifiedTime = modifiedTime;
  }

  return metadata;
}

export function breadcrumbListJsonLd(items = [], currentPath = "/") {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(index === items.length - 1 && !item.href ? currentPath : item.href || "/"),
    })),
  };
}

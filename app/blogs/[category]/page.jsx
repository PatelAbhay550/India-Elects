import React from "react";
import Link from "next/link";
import Footer from "@/components/footer";
import { notFound } from "next/navigation";
import { getBlogs } from "@/app/lib/data";
import { buildMetadata } from "@/app/lib/metadata";

const POSTS_PER_PAGE = 3;

async function getCategoryData(category) {
  const data = await getBlogs();
  const categories = data.categories || {};
  if (!categories[category]) return null;
  return categories[category];
}

export async function generateMetadata({ params, searchParams }) {
  const { category } = await params;
  const { page } = await searchParams;
  const pageNumber = Math.max(1, parseInt(page, 10) || 1);
  const name = decodeURIComponent(category);
  const path =
    pageNumber > 1
      ? `/blogs/${encodeURIComponent(category)}?page=${pageNumber}`
      : `/blogs/${encodeURIComponent(category)}`;
  return buildMetadata({
    title: `${name} Blogs | India Elects`,
    description: `Read the latest blogs in ${name} on India Elects.`,
    path,
    type: "website",
  });
}

const CategoryPage = async ({ params, searchParams }) => {
  const { category } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(pageParam, 10) || 1);

  let blogs;
  try {
    blogs = await getCategoryData(category);
  } catch (error) {
    return (
      <div className="container mx-auto p-4 text-red-600">
        Unable to load blog posts right now. Please try again shortly.
      </div>
    );
  }

  if (!blogs) {
    notFound();
  }

  const start = (page - 1) * POSTS_PER_PAGE;
  const end = start + POSTS_PER_PAGE;
  const currentBlogs = blogs.slice(start, end);

  const totalPages = Math.max(1, Math.ceil(blogs.length / POSTS_PER_PAGE));

  const getPageUrl = (pageNum) =>
    pageNum === 1
      ? `/blogs/${category}`
      : `/blogs/${category}?page=${pageNum}`;

  return (
    <div className="bg-gray-100 min-h-screen py-8">
      <div className="lg:mb-8 py-1 w-full h-20 bg-zinc-600/50 mb-4 flex items-center justify-between overflow-hidden pr-10 pl-1">
        <Link href="/">
          <h2 className="text-3xl font-bold">India Elects</h2>
        </Link>
      </div>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold capitalize">{category}</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
          {currentBlogs.map((blog, index) => (
            <Link
              key={index}
              href={`/blogs/${category}/${blog.title
                .replace(/ /g, "-")
                .toLowerCase()}`}
            >
              <div className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-200">
                <img
                  src={blog.image}
                  alt={blog.title}
                  className="w-full h-48 object-cover"
                  loading="lazy"
                />
                <div className="p-4">
                  <h3 className="text-xl font-bold">{blog.title}</h3>
                  <p className="text-gray-700 mt-2">{blog.summary}</p>
                  <p className="text-gray-500 mt-4">{blog.date}</p>
                  <p className="text-gray-500 mt-2">by {blog.author}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
        {totalPages > 1 && (
          <div className="flex justify-between mt-8">
            {page > 1 ? (
              <Link
                href={getPageUrl(page - 1)}
                rel="prev"
                className="bg-gray-300 text-gray-800 py-2 px-4 rounded-lg"
              >
                Previous
              </Link>
            ) : (
              <span className="bg-gray-300 text-gray-800 py-2 px-4 rounded-lg opacity-50">
                Previous
              </span>
            )}
            {page < totalPages ? (
              <Link
                href={getPageUrl(page + 1)}
                rel="next"
                className="bg-gray-300 text-gray-800 py-2 px-4 rounded-lg"
              >
                Next
              </Link>
            ) : (
              <span className="bg-gray-300 text-gray-800 py-2 px-4 rounded-lg opacity-50">
                Next
              </span>
            )}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default CategoryPage;


import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { apiRequest } from "@/services/api";

interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
}

interface CategoriesResponse {
  results: number;
  data: Category[];
}

export default async function ShopByCategory() {
  let categories: Category[] = [];
  let hasError = false;

  try {
    const response = await apiRequest<CategoriesResponse>("/categories");

    if (!Array.isArray(response.data)) {
      throw new Error("Invalid categories response.");
    }

    categories = response.data;
  } catch (error) {
    console.error("Failed to fetch categories:", error);
    hasError = true;
  }

  if (hasError) {
    return (
      <section className="w-full px-4.5 py-12 sm:py-16">
        <div className="mx-auto w-full max-w-384 min-[1572px]:px-4">
          <p role="alert" className="text-sm text-gray-600">
            Unable to load categories.{" "}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- This retry intentionally reloads the Home route with a native document navigation. */}
            <a href="/" className="font-medium text-[#16a34a] hover:underline">
              Try again
            </a>
          </p>
        </div>
      </section>
    );
  }

  if (categories.length === 0) return null;

  return (
    <section className="w-full px-4.5 py-12 sm:py-16">
      <div className="mx-auto w-full max-w-384 min-[1572px]:px-4">
        
        <div className="mb-16 flex items-center justify-between gap-4">
          <h2 className="flex items-center gap-3 text-2xl font-bold text-[#172b4d] sm:text-3xl">
            <span className="h-10 w-2 rounded-full bg-[#16a34a]" />

            <span>
              Shop By <span className="text-[#16a34a]">Category</span>
            </span>
          </h2>

          <Link
            href="/categories"
            className="group flex shrink-0 items-center gap-2 text-sm font-medium text-[#16a34a] transition-colors motion-fast hover:text-green-700 sm:text-xl"
          >
            View All Categories

            <ArrowRight
              size={23}
              className="transition-transform motion-fast group-hover:translate-x-1"
            />
          </Link>
        </div>

        
        <div className="grid grid-cols-2 gap-4.5 sm:grid-cols-3 lg:grid-cols-6 xl:grid-cols-6">
          {categories.map((category) => (
            <Link
              key={category._id}
              href={`/search?category=${category._id}`}
              className="group flex min-h-46.75 flex-col items-center justify-center gap-3 rounded-xl border border-gray-100 bg-white px-3 py-5 shadow-sm transition-[transform,box-shadow] motion-ui hover:-translate-y-1 hover:shadow-md"
            >
              <div className="relative h-25 w-25 shrink-0 overflow-hidden rounded-full">
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="100px"
                  className="object-contain transition-transform motion-ui group-hover:scale-105"
                />
              </div>

              <h3 className="text-center text-base font-medium text-[#172b4d] transition-colors motion-fast group-hover:text-[#16a34a] sm:text-xl">
                {category.name}
              </h3>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

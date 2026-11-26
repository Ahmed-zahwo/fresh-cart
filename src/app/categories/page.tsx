
import type { Metadata } from "next";
import Link from "next/link";
import { FolderOpen, Layers } from "lucide-react";
import CategoryCard from "@/components/categories/CategoryCard";
import { getCategories } from "@/services/category.service";

export const metadata: Metadata = {
  title: "All Categories | FreshCart",
  description: "Browse our wide range of product categories.",
};

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <main className="-mb-8 bg-[#fbfcfd] sm:-mb-10">
      <section className="h-[228px] bg-[linear-gradient(135deg,#16a34a_0%,#4ade80_100%)] sm:h-60">
        <div className="mx-auto flex h-full w-full max-w-[1544px] flex-col px-5 pt-12 sm:pt-16">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2.5 text-sm"
          >
            <Link href="/" className="group">
              <span className="text-white/80 transition-colors group-hover:text-white">
                Home
              </span>
            </Link>

            <span className="text-white/60">/</span>

            <span aria-current="page" className="text-white">
              Categories
            </span>
          </nav>

          <div className="mt-6 flex items-start gap-4 sm:gap-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/20 text-white sm:h-14 sm:w-14 sm:rounded-xl">
              <Layers size={22} strokeWidth={2} aria-hidden="true" className="sm:hidden" />
              <Layers size={30} strokeWidth={2} aria-hidden="true" className="hidden sm:block" />
            </div>

            <div>
              <h1 className="text-[28px] font-bold leading-9 text-white sm:text-[32px] sm:leading-10">
                All Categories
              </h1>

              <p className="mt-1 text-sm text-white/80 sm:text-base">
                Browse our wide range of product categories
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1544px] px-5 pt-10 pb-10">
        {categories.length === 0 ? (
          <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#d8e0e8] bg-white px-6 text-center">
            <FolderOpen
              size={44}
              strokeWidth={1.7}
              className="text-primary"
              aria-hidden="true"
            />

            <h2 className="mt-4 text-xl font-bold text-[#172b4d]">
              No Categories Available
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-[#64748b]">
              We couldn&apos;t find any categories right now. Please try again
              later.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-[18px] md:grid-cols-5 lg:gap-[27px]">
            {categories.map((category) => (
              <CategoryCard key={category._id} category={category} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

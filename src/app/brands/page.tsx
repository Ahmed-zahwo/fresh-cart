import type { Metadata } from "next";
import Link from "next/link";
import { Tags } from "lucide-react";
import BrandCard from "@/components/brands/BrandCard";
import { getBrands } from "@/services/brand.service";

export const metadata: Metadata = {
  title: "Top Brands | FreshCart",
  description: "Shop from your favorite brands.",
};

export const dynamic = "force-dynamic";

export default async function BrandsPage() {
  const brands = await getBrands();

  return (
    <main className="-mb-8 bg-[#fbfcfd] sm:-mb-10">
      <section className="h-[204px] bg-[linear-gradient(135deg,#7f24ff_0%,#c17bff_100%)] md:h-60">
        <div className="mx-auto flex h-full w-full max-w-[1544px] flex-col px-5 pt-12 md:pt-16">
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
              Brands
            </span>
          </nav>

          <div className="mt-6 flex items-start gap-4 sm:gap-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/20 text-white sm:h-14 sm:w-14 sm:rounded-xl">
              <Tags size={22} strokeWidth={2} aria-hidden="true" className="sm:hidden" />
              <Tags size={30} strokeWidth={2} aria-hidden="true" className="hidden sm:block" />
            </div>

            <div>
              <h1 className="text-[28px] font-bold leading-9 text-white sm:text-[32px] sm:leading-10">
                Top Brands
              </h1>

              <p className="mt-1 text-sm text-white/80 sm:text-base">
                Shop from your favorite brands
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1544px] px-5 pt-10 pb-10">
        {brands.length === 0 ? (
          <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#d8e0e8] bg-white px-6 text-center">
            <Tags
              size={44}
              strokeWidth={1.7}
              className="text-primary"
              aria-hidden="true"
            />

            <h2 className="mt-4 text-xl font-bold text-[#172b4d]">
              No Brands Available
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-[#64748b]">
              We couldn&apos;t find any brands right now. Please try again
              later.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 md:grid-cols-4 md:gap-x-[29px] md:gap-y-4 lg:grid-cols-6 xl:gap-x-6">
            {brands.map((brand) => (
              <BrandCard key={brand._id} brand={brand} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

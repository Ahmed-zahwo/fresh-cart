
import { Suspense } from "react";
import HeroSlider from "@/components/home/HeroSlider";
import FeaturesBar from "@/components/home/FeaturesBar";
import ShopByCategory from "@/components/home/ShopByCategory";
import PromoBanners from "@/components/home/PromoBanners";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import NewsletterSection from "@/components/home/NewsletterSection";

export default function Home() {
  return (
    <>
      <HeroSlider />
      <FeaturesBar />
      <Suspense fallback={<ShopByCategoryFallback />}>
        <ShopByCategory />
      </Suspense>
      <PromoBanners />
      <Suspense fallback={<FeaturedProductsFallback />}>
        <FeaturedProducts />
      </Suspense>
      <NewsletterSection />
      
    </>
  );
}

function ShopByCategoryFallback() {
  return (
    <section
      aria-busy="true"
      className="w-full px-4.5 py-12 sm:py-16"
    >
      <span role="status" aria-live="polite" className="sr-only">
        Loading categories
      </span>

      <div
        aria-hidden="true"
        className="mb-16 flex items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <span className="h-10 w-2 rounded-full bg-green-100" />
          <span className="h-8 w-52 rounded bg-gray-100" />
        </div>
        <span className="h-6 w-40 rounded bg-gray-100" />
      </div>

      <div
        aria-hidden="true"
        className="grid grid-cols-2 gap-4.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6"
      >
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="flex min-h-46.75 flex-col items-center justify-center gap-3 rounded-xl border border-gray-100 bg-white px-3 py-5 shadow-sm"
          >
            <span className="h-25 w-25 shrink-0 rounded-full bg-gray-100" />
            <span className="h-5 w-24 rounded bg-gray-100" />
          </div>
        ))}
      </div>
    </section>
  );
}

function FeaturedProductsFallback() {
  return (
    <section
      aria-busy="true"
      className="w-full px-4.5 py-12 sm:py-16"
    >
      <span role="status" aria-live="polite" className="sr-only">
        Loading featured products
      </span>

      <div aria-hidden="true" className="mb-10 flex h-10 items-center gap-3">
        <span className="h-10 w-2 rounded-full bg-green-100" />
        <span className="h-8 w-56 rounded bg-gray-100" />
      </div>

      <div
        aria-hidden="true"
        className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
      >
        {Array.from({ length: 40 }, (_, index) => (
          <article
            key={index}
            className="flex flex-col overflow-hidden rounded-[11px] border border-[#e0e4eb] bg-white p-3 sm:p-5"
          >
            <div className="mb-3 aspect-square w-full rounded-lg bg-gray-100" />

            <div className="mt-auto flex flex-col">
              <span className="mb-1 h-4 w-1/3 rounded bg-gray-100" />
              <span className="mb-2 h-12 w-full rounded bg-gray-100" />

              <div className="mb-4 flex h-6 items-center gap-1.5">
                <span className="h-4 w-24 rounded bg-gray-100" />
                <span className="h-4 w-16 rounded bg-gray-100" />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="h-6 w-20 rounded bg-gray-100" />
                <span className="h-11 w-11 shrink-0 rounded-full bg-green-50" />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

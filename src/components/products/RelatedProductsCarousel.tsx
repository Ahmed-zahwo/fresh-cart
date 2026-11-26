"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import ProductCard from "@/components/home/ProductCard";
import type { Product } from "@/types/product";

const CARD_GAP = 16;
const EDGE_TOLERANCE = 1;

export default function RelatedProductsCarousel({
  products,
}: {
  products: Product[];
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const updateArrows = useCallback(() => {
    const track = trackRef.current;

    if (!track) return;

    setCanScrollPrev(track.scrollLeft > EDGE_TOLERANCE);
    setCanScrollNext(
      track.scrollLeft + track.clientWidth <
        track.scrollWidth - EDGE_TOLERANCE
    );
  }, []);

  useEffect(() => {
    const track = trackRef.current;

    if (!track) return;

    updateArrows();

    track.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);

    return () => {
      track.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, [products.length, updateArrows]);

  function scrollByCard(direction: -1 | 1) {
    const track = trackRef.current;

    if (!track) return;

    const firstCard = track.firstElementChild as HTMLElement | null;
    const cardWidth = firstCard?.getBoundingClientRect().width ?? 0;

    track.scrollBy({
      left: direction * (cardWidth + CARD_GAP),
      behavior: "smooth",
    });
  }

  if (products.length === 0) return null;

  return (
    <section
      aria-labelledby="related-products-heading"
      className="w-full py-8 sm:py-10"
    >
      <div className="w-full px-4">
        <div className="mb-4 flex items-center justify-between gap-4 sm:mb-5">
          <div className="flex items-center gap-3">
            <span className="h-7 w-1.25 shrink-0 rounded-full bg-[#16a34a] xl:h-9" />

            <h2
              id="related-products-heading"
              className="text-2xl font-bold text-[#172b4d] xl:text-3xl"
            >
              You May Also <span className="text-[#16a34a]">Like</span>
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              disabled={!canScrollPrev}
              aria-label="Previous products"
              className="flex size-9 items-center justify-center rounded-full bg-[#f3f4f6] text-[#4b5563] transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:text-[#c7ccd3] disabled:hover:bg-[#f3f4f6] xl:size-10"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              type="button"
              onClick={() => scrollByCard(1)}
              disabled={!canScrollNext}
              aria-label="Next products"
              className="flex size-9 items-center justify-center rounded-full bg-[#f3f4f6] text-[#4b5563] transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:text-[#c7ccd3] disabled:hover:bg-[#f3f4f6] xl:size-10"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain py-1 [scrollbar-none] [&::-webkit-scrollbar]:hidden"
        >
          {products.map((product) => (
            <div
              key={product._id}
              className="flex w-full flex-none snap-start sm:w-[calc((100%-1rem)/2)] md:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3rem)/4)] xl:w-[calc((100%-4rem)/5)] [&>article]:w-full"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

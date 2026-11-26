
"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

const slides = [
  {
    title: "Fresh Products Delivered to your Door",
    description: "Get 20% off your first order",
    primaryText: "Shop Now",
    primaryLink: "/products",
    secondaryText: "View Deals",
    secondaryLink: "/deals",
  },
  {
    title: "Premium Quality Guaranteed",
    description: "Fresh from farm to your table",
    primaryText: "Shop Now",
    primaryLink: "/products",
    secondaryText: "Learn More",
    secondaryLink: "/about",
  },
  {
    title: "Fast & Free Delivery",
    description: "Same day delivery available",
    primaryText: "Order Now",
    primaryLink: "/products",
    secondaryText: "Delivery Info",
    secondaryLink: "/delivery",
  },
];

export default function HeroSlider() {
  const [activeSlide, setActiveSlide] = useState(0);

  function handleNext() {
    setActiveSlide((prev) => (prev + 1) % slides.length);
  }

  function handlePrevious() {
    setActiveSlide(
      (prev) => (prev - 1 + slides.length) % slides.length
    );
  }

  return (
    <section
      className="relative isolate h-[400px] min-h-0 overflow-hidden bg-cover bg-center"
      style={{
        backgroundImage: "url('/home-slider-1.d79601a8.png')",
      }}
    >
      
      <div
        className="absolute inset-0 z-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(0, 200, 83, 0.88) 0%, rgba(0, 184, 73, 0.72) 52%, rgba(0, 120, 52, 0.54) 100%)",
        }}
      />

      
      <div className="absolute inset-0 z-10 overflow-hidden">
        {slides.map((slide, index) => (
          <div
            key={slide.title}
            className="absolute inset-0 flex h-full w-full items-center transition-transform duration-[1200ms] ease-in-out"
            style={{
              transform: `translate3d(${(index - activeSlide) * 100}%, 0, 0)`,
            }}
            aria-hidden={activeSlide !== index}
          >
            {/* Slide Content */}
            <div className="mx-auto w-full px-8 md:px-[10%] xl:px-[10.9%]">
              <div
                style={{
                  transitionTimingFunction:
                    activeSlide === index ? "var(--ease-enter)" : "var(--ease-exit)",
                }}
                className={`w-full max-w-[390px] transition-[opacity,transform] motion-ui ${
                  activeSlide === index
                    ? "translate-y-0 opacity-100"
                    : "translate-y-1 opacity-0"
                }`}
              >
                <h1 className="text-[30px] font-bold leading-[1.15] text-white sm:text-[32px]">
                  {slide.title}
                </h1>

                <p className="mt-4 text-base font-medium text-white">
                  {slide.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href={slide.primaryLink}
                    tabIndex={activeSlide === index ? 0 : -1}
                    className="flex h-11 w-[127px] items-center justify-center rounded-lg bg-white text-base font-semibold text-green-600 transition-colors motion-fast hover:bg-green-50"
                  >
                    {slide.primaryText}
                  </Link>

                  <Link
                    href={slide.secondaryLink}
                    tabIndex={activeSlide === index ? 0 : -1}
                    className="flex h-11 w-[134px] items-center justify-center rounded-lg border border-white bg-transparent text-base font-semibold text-white! transition-colors motion-fast hover:bg-white hover:text-green-700!"
                  >
                    {slide.secondaryText}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Previous Arrow */}
      <button
        type="button"
        onClick={handlePrevious}
        aria-label="Previous slide"
        className="absolute left-4 top-1/2 z-20 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-green-600 shadow-md transition-colors motion-fast hover:bg-white md:flex"
      >
        <ChevronLeft size={24} />
      </button>

      {/* Next Arrow */}
      <button
        type="button"
        onClick={handleNext}
        aria-label="Next slide"
        className="absolute right-4 top-1/2 z-20 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-green-600 shadow-md transition-colors motion-fast hover:bg-white md:flex"
      >
        <ChevronRight size={24} />
      </button>

      {/* Slider Dots */}
      <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
        {slides.map((slide, index) => (
          <button
            key={slide.title}
            type="button"
            onClick={() => setActiveSlide(index)}
            aria-label={`Go to slide ${index + 1}`}
            aria-current={activeSlide === index ? "true" : undefined}
            className={`h-3 rounded-full transition-all motion-ui ${
              activeSlide === index
                ? "w-8 bg-white"
                : "w-3 bg-white/50 hover:bg-white/80"
            }`}
          />
        ))}
      </div>
    </section>
  );
}

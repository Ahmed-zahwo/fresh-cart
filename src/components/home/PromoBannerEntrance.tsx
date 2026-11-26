"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

interface PromoBannerEntranceProps {
  children: ReactNode;
}

export default function PromoBannerEntrance({
  children,
}: PromoBannerEntranceProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;

    if (
      !wrapper ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof IntersectionObserver === "undefined"
    ) {
      return;
    }

    const banners = Array.from(
      wrapper.querySelectorAll<HTMLElement>("[data-promo-entrance-direction]"),
    );
    const animations: Animation[] = [];
    let disposed = false;
    let hasStarted = false;

    if (banners.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          disposed ||
          hasStarted ||
          !entries.some((entry) => entry.isIntersecting)
        ) {
          return;
        }

        hasStarted = true;
        observer.disconnect();

        const desiredDistance =
          window.matchMedia("(max-width: 639px)").matches
            ? 60
            : window.matchMedia("(max-width: 1023px)").matches
              ? 80
              : 120;

        for (const banner of banners) {
          if (typeof banner.animate !== "function") continue;

          const direction = banner.dataset.promoEntranceDirection;
          const offset =
            direction === "left" ? -desiredDistance : desiredDistance;
          const animation = banner.animate(
            [
              { opacity: 0, transform: `translateX(${offset}px)` },
              { opacity: 1, transform: "translateX(0)" },
            ],
            {
              duration: 1200,
              easing: "cubic-bezier(0.16, 1, 0.3, 1)",
              fill: "both",
            },
          );

          animation.onfinish = () => animation.cancel();
          animations.push(animation);
        }
      },
      { threshold: 0, rootMargin: "0px 0px 200px 0px" },
    );

    observer.observe(wrapper);

    return () => {
      disposed = true;
      observer.disconnect();
      animations.forEach((animation) => animation.cancel());
    };
  }, []);

  return <div ref={wrapperRef}>{children}</div>;
}

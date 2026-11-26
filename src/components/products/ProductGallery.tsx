"use client";

import Image from "next/image";
import { useState } from "react";

interface Props {
  images: string[];
  title: string;
}

export default function ProductGallery({ images, title }: Props) {
  const [active, setActive] = useState(0);
  const [imageSettled, setImageSettled] = useState(true);

  function selectImage(index: number) {
    if (index === active) return;

    setActive(index);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setImageSettled(true);
      return;
    }

    setImageSettled(false);
  }

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm lg:sticky lg:top-24">
      <div className="relative aspect-4/5 w-full overflow-hidden rounded-lg bg-gray-50">
        <Image
          src={images[active]}
          alt={title}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 33vw"
          onLoad={() => setImageSettled(true)}
          onError={() => setImageSettled(true)}
          className={`object-cover transition-[opacity,transform] motion-ui ${
            imageSettled ? "scale-100 opacity-100" : "scale-[0.99] opacity-90"
          }`}
        />
      </div>

      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={`${img}-${i}`}
              type="button"
              onClick={() => selectImage(i)}
              aria-label={`Show image ${i + 1}`}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-md border-2 bg-gray-50 sm:h-20 sm:w-20 ${
                i === active ? "border-blue-500" : "border-transparent"
              }`}
            >
              <Image
                src={img}
                alt={`${title} ${i + 1}`}
                fill
                sizes="80px"
                className="object-contain"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

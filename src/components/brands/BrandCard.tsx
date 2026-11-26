import Image from "next/image";
import Link from "next/link";
import type { Brand } from "@/types/brand";

export default function BrandCard({ brand }: { brand: Brand }) {
  return (
    <Link
      href={`/search?brand=${brand._id}`}
      className="group flex flex-col rounded-xl border border-[#f3f4f6] bg-white px-4 pt-4 pb-9 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-all duration-200 hover:border-primary hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:px-5 lg:pt-5"
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-[#f9fafb]">
        <Image
          src={brand.image}
          alt={`${brand.name} logo`}
          fill
          sizes="(min-width: 1280px) 232px, (min-width: 1024px) 141px, (min-width: 768px) 160px, 42vw"
          className="object-contain p-4 sm:p-5"
        />
      </div>

      <h2 className="mt-4 truncate text-center text-sm font-semibold leading-7 text-[#172b4d] transition-colors duration-200 group-hover:text-primary">
        {brand.name}
      </h2>
    </Link>
  );
}

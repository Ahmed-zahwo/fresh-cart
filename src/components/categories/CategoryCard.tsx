
import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/types/category";

export default function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      href={`/search?category=${category._id}`}
      className="group flex flex-col rounded-xl border border-[#f3f4f6] bg-white px-4 pt-4 pb-9 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-colors duration-200 hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:px-6 lg:pt-6 lg:pb-11"
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-[#f5f6f7]">
        <Image
          src={category.image}
          alt={category.name}
          fill
          sizes="(min-width: 1536px) 231px, (min-width: 1024px) 14vw, (min-width: 768px) 12vw, 42vw"
          className="object-cover"
        />
      </div>

      <h2 className="mt-4 text-center text-base font-semibold leading-7 text-[#172b4d] transition-colors duration-200 group-hover:text-primary">
        {category.name}
      </h2>
    </Link>
  );
}

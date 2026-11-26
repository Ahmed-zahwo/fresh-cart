
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PromoBannerEntrance from "./PromoBannerEntrance";

const promotions = [
  {
    badge: "🔥 Deal of the Day",
    title: "Fresh Organic Fruits",
    description: "Get up to 40% off on selected organic fruits",
    discount: "40% OFF",
    code: "ORGANIC40",
    button: "Shop Now",
    background: "bg-gradient-to-br from-[#00b879] to-[#007b55]",
    buttonColor: "text-[#009966]",
  },
  {
    badge: "✨ New Arrivals",
    title: "Exotic Vegetables",
    description: "Discover our latest collection of premium vegetables",
    discount: "25% OFF",
    code: "FRESH25",
    button: "Explore Now",
    background: "bg-gradient-to-br from-[#ff8515] to-[#ff2458]",
    buttonColor: "text-[#ff6500]",
  },
];

export default function PromoBanners() {
  return (
    <section className="w-full overflow-x-clip px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
      <div className="mx-auto w-full max-w-384 min-[1616px]:px-4">
        <PromoBannerEntrance>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-7.5">
            {promotions.map((promo, index) => (
              <div
                key={promo.title}
                data-promo-entrance-direction={index === 0 ? "left" : "right"}
                className={`relative isolate min-h-93.75 overflow-hidden rounded-[20px] ${promo.background}`}
              >
                {/* Decorative Circles */}
                <div className="pointer-events-none absolute -right-1 top-0 -z-10 size-50 rounded-full bg-white/10" />
                <div className="pointer-events-none absolute -bottom-20 -left-20 -z-10 size-40 rounded-full bg-white/10" />

                {/* Content */}
                <div className="relative z-10 flex h-full min-h-93.75 flex-col items-start px-7 py-9 sm:px-10">
                  {/* Badge */}
                  <span className="mb-5 inline-flex items-center rounded-full bg-white/20 px-5 py-2 text-sm font-medium text-white">
                    {promo.badge}
                  </span>

                  {/* Title */}
                  <h2 className="text-2xl font-bold text-white sm:text-3xl">
                    {promo.title}
                  </h2>

                  {/* Description */}
                  <p className="mt-3 text-base font-medium text-white sm:text-xl">
                    {promo.description}
                  </p>

                  {/* Discount */}
                  <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                    <span className="text-3xl font-bold text-white sm:text-4xl">
                      {promo.discount}
                    </span>

                    <span className="text-sm text-white sm:text-base">
                      Use code:{" "}
                      <strong className="font-bold">{promo.code}</strong>
                    </span>
                  </div>

                  {/* Button */}
                  <Link
                    href="/products"
                    className={`mt-8 inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 text-lg font-semibold ${promo.buttonColor} transition-[transform,box-shadow] motion-ui hover:-translate-y-1 hover:shadow-lg`}
                  >
                    {promo.button}
                    <ArrowRight size={22} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </PromoBannerEntrance>
      </div>
    </section>
  );
}

import {
  Headset,
  RotateCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";

const benefits = [
  {
    title: "Free Shipping",
    description: "On orders over 500 EGP",
    icon: Truck,
  },
  {
    title: "Easy Returns",
    description: "14-day return policy",
    icon: RotateCcw,
  },
  {
    title: "Secure Payment",
    description: "100% secure checkout",
    icon: ShieldCheck,
  },
  {
    title: "24/7 Support",
    description: "Contact us anytime",
    icon: Headset,
  },
];

export default function OrdersBenefitsStrip() {
  return (
    <section className="mt-8 bg-[#f1fcf6] py-5 sm:mt-10 sm:py-6">
      <div className="mx-auto grid w-full max-w-384 grid-cols-1 gap-4 px-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {benefits.map((benefit) => {
          const Icon = benefit.icon;

          return (
            <div key={benefit.title} className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e2f8eb] text-primary">
                <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
              </span>

              <div>
                <p className="text-sm font-bold text-[#111827]">
                  {benefit.title}
                </p>

                <p className="mt-0.5 text-xs text-[#5b7a6e]">
                  {benefit.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

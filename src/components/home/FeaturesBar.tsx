
import {
  Truck,
  ShieldCheck,
  RefreshCw,
  Headset,
} from "lucide-react";

const features = [
  {
    title: "Free Shipping",
    description: "On orders over 500 EGP",
    icon: Truck,
  },
  {
    title: "Secure Payment",
    description: "100% secure transactions",
    icon: ShieldCheck,
  },
  {
    title: "Easy Returns",
    description: "14-day return policy",
    icon: RefreshCw,
  },
  {
    title: "24/7 Support",
    description: "Dedicated support team",
    icon: Headset,
  },
];

export default function FeaturesBar() {
  return (
    <section className="bg-white px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto grid max-w-360 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <div
              key={feature.title}
              className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 transition-[transform,box-shadow] motion-ui hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(0,0,0,0.08)] sm:p-6"
            >
              
              <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-green-50 text-primary">
                <Icon size={23} strokeWidth={1.8} />
              </div>

              
              <div>
                <h3 className="text-sm font-semibold text-gray-900 sm:text-base">
                  {feature.title}
                </h3>

                <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                  {feature.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

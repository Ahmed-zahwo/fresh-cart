import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface CheckoutCardProps {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  children: ReactNode;
}

export default function CheckoutCard({
  title,
  subtitle,
  icon: Icon,
  children,
}: CheckoutCardProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="bg-gradient-to-r from-green-600 to-green-700 px-4 py-[18px] text-white sm:px-5">
        <h2 className="flex items-center gap-2 text-base font-bold leading-6">
          <Icon size={18} aria-hidden="true" />
          {title}
        </h2>

        <p className="mt-1 text-xs leading-4 text-green-100">{subtitle}</p>
      </div>

      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

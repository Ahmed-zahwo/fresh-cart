
import Link from "next/link";
import { ChevronRight, MapPin, Settings } from "lucide-react";

type AccountNavProps = {
  active?: "addresses" | "settings";
};

export default function AccountNav({ active = "settings" }: AccountNavProps) {
  const addressesActive = active === "addresses";

  return (
    <aside
      aria-label="Account navigation"
      className="h-fit rounded-2xl border border-[#e6e9ee] bg-white p-4 shadow-sm"
    >
      <h2 className="px-2 text-[15px] font-bold text-[#0f172a]">My Account</h2>

      <nav className="mt-3 space-y-1">
        {addressesActive ? (
          <>
            <Link
              href="/profile/addresses"
              aria-current="page"
              className="flex items-center justify-between rounded-xl bg-green-50 px-2.5 py-2.5 text-sm font-semibold text-primary"
            >
              <span className="flex items-center gap-2 whitespace-nowrap">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-white">
                  <MapPin size={15} aria-hidden="true" />
                </span>
                My Addresses
              </span>

              <ChevronRight size={16} aria-hidden="true" />
            </Link>

            <Link
              href="/profile/settings"
              className="flex items-center justify-between rounded-xl px-2.5 py-2.5 text-sm font-medium text-[#4b5563] transition hover:bg-gray-50"
            >
              <span className="flex items-center gap-2 whitespace-nowrap">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gray-100 text-[#6b7280]">
                  <Settings size={15} aria-hidden="true" />
                </span>
                Settings
              </span>

              <ChevronRight
                size={16}
                className="text-[#9ca3af]"
                aria-hidden="true"
              />
            </Link>
          </>
        ) : (
          <>
            <Link
              href="/profile/addresses"
              className="flex items-center justify-between rounded-xl px-2.5 py-2.5 text-sm font-medium text-[#4b5563] transition hover:bg-gray-50"
            >
              <span className="flex items-center gap-2 whitespace-nowrap">
                <MapPin size={17} className="text-[#6b7280]" aria-hidden="true" />
                My Addresses
              </span>

              <ChevronRight
                size={16}
                className="text-[#9ca3af]"
                aria-hidden="true"
              />
            </Link>

            <Link
              href="/profile/settings"
              aria-current="page"
              className="flex items-center justify-between rounded-xl bg-green-50 px-2.5 py-2.5 text-sm font-semibold text-primary"
            >
              <span className="flex items-center gap-2 whitespace-nowrap">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-white">
                  <Settings size={15} aria-hidden="true" />
                </span>
                Settings
              </span>

              <ChevronRight size={16} aria-hidden="true" />
            </Link>
          </>
        )}
      </nav>
    </aside>
  );
}

import { MapPin, Plus } from "lucide-react";

type Props = {
  onAddAddress: () => void;
};

export default function AddressEmptyState({ onAddAddress }: Props) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-[#e6e9ee] bg-white px-5 py-12 text-center shadow-sm sm:px-8 sm:py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(22,163,74,0.09),_transparent_55%)]"
      />

      <div className="relative mx-auto flex h-28 w-28 items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-green-50" />
        <div className="absolute inset-3 rounded-full border border-dashed border-green-200" />

        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-primary shadow-sm ring-1 ring-green-100">
          <MapPin size={30} strokeWidth={1.8} aria-hidden="true" />
        </div>

        <span
          aria-hidden="true"
          className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white shadow-[0_8px_18px_-8px_rgba(22,163,74,0.8)]"
        >
          <Plus size={16} />
        </span>
      </div>

      <h3 className="relative mt-6 text-lg font-bold text-[#0f172a] sm:text-xl">
        No saved addresses yet
      </h3>

      <p className="relative mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
        Add your first delivery address to make checkout faster and keep your
        details ready for your next order.
      </p>

      <button
        type="button"
        onClick={onAddAddress}
        aria-haspopup="dialog"
        className="relative mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-white shadow-[0_10px_22px_-10px_rgba(22,163,74,0.65)] transition hover:bg-green-700"
      >
        <Plus size={17} aria-hidden="true" />
        Add Address
      </button>

      <p className="relative mt-4 text-xs text-gray-400">
        Your saved addresses will appear here.
      </p>
    </section>
  );
}

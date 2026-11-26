import Image from "next/image";
import {
  ClipboardList,
  LoaderCircle,
  Package,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";

import type { CartItem } from "@/context/CartContext";

import CheckoutCard from "./CheckoutCard";

interface OrderSummaryCardProps {
  items: CartItem[];
  count: number;
  total: number;
  isSubmitting: boolean;
  submitError: string;
}

function formatPrice(price: number) {
  return `${price.toLocaleString("en-EG", {
    maximumFractionDigits: 0,
  })} EGP`;
}

export default function OrderSummaryCard({
  items,
  count,
  total,
  isSubmitting,
  submitError,
}: OrderSummaryCardProps) {
  const isFreeShipping = total >= 500;

  return (
    <CheckoutCard
      title="Order Summary"
      subtitle={`${count} ${count === 1 ? "item" : "items"}`}
      icon={ShoppingBag}
    >
      <div className="space-y-2.5">
        {items.map((item) => {
          const { product, quantity } = item;
          const unitPrice = product.priceAfterDiscount ?? product.price;
          const lineTotal = unitPrice * quantity;

          return (
            <div
              key={product._id}
              className="flex items-center gap-3 rounded-xl bg-[#f8fafc] p-3"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-100 bg-white sm:h-14 sm:w-14">
                <Image
                  src={product.imageCover}
                  alt={product.title}
                  width={56}
                  height={56}
                  unoptimized
                  className="h-full w-full object-contain p-1.5"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-tight text-gray-900">
                  {product.title}
                </p>

                <p className="mt-0.5 text-[11px] text-gray-500">
                  {quantity} &times; {formatPrice(unitPrice)}
                </p>
              </div>

              <p className="shrink-0 text-sm font-bold text-gray-900">
                {formatPrice(lineTotal).replace(" EGP", "")}
                <span className="ml-0.5 text-[10px] font-normal text-gray-400">
                  EGP
                </span>
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-4 space-y-3 border-t border-dashed border-gray-200 pt-4">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-gray-600">Subtotal</span>

          <span className="font-medium text-gray-900">
            {formatPrice(total)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="flex items-center gap-1.5 text-gray-600">
            <Truck size={15} aria-hidden="true" />
            Shipping
          </span>

          {isFreeShipping ? (
            <span className="font-semibold text-primary">FREE</span>
          ) : (
            <span className="text-right text-xs text-gray-500">
              Shipping calculated by store
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-dashed border-gray-200 pt-4">
        <span className="text-sm font-semibold text-gray-900">Total</span>

        <span className="text-lg font-bold text-primary">
          {formatPrice(total)}
        </span>
      </div>

      {submitError && (
        <p
          role="alert"
          className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
        >
          {submitError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white shadow-lg shadow-green-600/20 transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSubmitting ? (
          <>
            <LoaderCircle
              size={18}
              className="animate-spin"
              aria-hidden="true"
            />
            Placing Order...
          </>
        ) : (
          <>
            <ClipboardList size={18} aria-hidden="true" />
            Place Order
          </>
        )}
      </button>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[10px] text-gray-500">
        <span className="flex items-center gap-1.5">
          <ShieldCheck size={13} className="text-green-500" aria-hidden="true" />
          Secure
        </span>

        <span className="flex items-center gap-1.5">
          <Truck size={13} className="text-blue-500" aria-hidden="true" />
          Fast Delivery
        </span>

        <span className="flex items-center gap-1.5">
          <Package size={13} className="text-amber-500" aria-hidden="true" />
          Easy Returns
        </span>
      </div>
    </CheckoutCard>
  );
}

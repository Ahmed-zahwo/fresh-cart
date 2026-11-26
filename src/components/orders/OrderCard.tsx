"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Banknote,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Clock,
  CreditCard,
  MapPin,
  Phone,
  ShoppingBag,
  Truck,
} from "lucide-react";

import type { UserOrder } from "@/types/order";

function formatAmount(value: number) {
  return value.toLocaleString("en-EG", {
    maximumFractionDigits: 0,
  });
}

function formatPrice(value: number) {
  return `${formatAmount(value)} EGP`;
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-EG", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function paymentMethodLabel(paymentMethodType: string) {
  return paymentMethodType === "cash"
    ? "Cash on Delivery"
    : paymentMethodType;
}

type PillTone = "amber" | "blue" | "green";

const pillTones: Record<PillTone, string> = {
  amber: "bg-[#fff2d6] text-[#d08a00]",
  blue: "bg-[#e8f1ff] text-[#2f6fed]",
  green: "bg-[#e3f8ec] text-[#12965f]",
};

function StatusPill({
  tone,
  icon: Icon,
  label,
}: {
  tone: PillTone;
  icon: LucideIcon;
  label: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold sm:px-3 sm:text-xs ${pillTones[tone]}`}
    >
      <Icon size={12} strokeWidth={2.4} aria-hidden="true" />
      {label}
    </span>
  );
}

export default function OrderCard({
  order,
  defaultOpen = false,
}: {
  order: UserOrder;
  defaultOpen?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const totalQuantity = order.cartItems.reduce(
    (total, item) => total + item.count,
    0
  );
  const leadItem = order.cartItems[0];
  const subtotal = order.cartItems.reduce(
    (total, item) => total + item.price * item.count,
    0
  );
  const isCash = order.paymentMethodType === "cash";
  const PaymentIcon = isCash ? Banknote : CreditCard;
  const panelId = `order-items-${order._id}`;

  return (
    <article
      className={`overflow-hidden rounded-[22px] border bg-white transition-all duration-300 ${
        isOpen
          ? "border-emerald-300/80 shadow-[0_18px_45px_-24px_rgba(16,185,129,0.55)]"
          : "border-gray-200/80 shadow-[0_1px_3px_rgba(16,24,40,0.05)] hover:border-gray-300"
      }`}
    >
      <div className="p-4 sm:p-5 lg:p-6">
        <div className="flex gap-3.5 sm:gap-5">
          {/* Product thumbnail */}
          <div className="relative shrink-0">
            <Link
              href={`/products/${encodeURIComponent(
                leadItem?.product._id ?? ""
              )}`}
              aria-label={
                leadItem
                  ? `View ${leadItem.product.title}`
                  : "View order product"
              }
              className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-gray-100 bg-[#f7f9fa] transition hover:border-emerald-200 sm:h-22 sm:w-22"
            >
              {leadItem ? (
                <Image
                  src={leadItem.product.imageCover}
                  alt={leadItem.product.title}
                  width={176}
                  height={176}
                  unoptimized
                  className="h-full w-full object-contain p-2"
                />
              ) : (
                <ShoppingBag
                  size={26}
                  className="text-gray-300"
                  aria-hidden="true"
                />
              )}
            </Link>

            {totalQuantity > 1 ? (
              <span className="pointer-events-none absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-[#111827] px-1.5 text-[11px] font-bold text-white ring-2 ring-white">
                {totalQuantity}
              </span>
            ) : null}
          </div>

          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex items-start justify-between gap-2.5 sm:gap-4">
              <div className="min-w-0 flex-1">
                {/* Payment & delivery status, kept visually separate */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusPill
                    tone={order.isPaid ? "green" : "amber"}
                    icon={order.isPaid ? CheckCircle2 : Clock}
                    label={order.isPaid ? "Paid" : "Unpaid"}
                  />

                  <StatusPill
                    tone={order.isDelivered ? "green" : "blue"}
                    icon={order.isDelivered ? CheckCircle2 : Truck}
                    label={order.isDelivered ? "Delivered" : "Not delivered"}
                  />
                </div>

                <p className="mt-2.5 break-all text-sm font-bold leading-snug text-[#111827] sm:text-base">
                  <span className="mr-1 font-semibold text-gray-400">#</span>
                  {order._id}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-gray-500 sm:gap-x-2.5 sm:text-xs">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays
                      size={13}
                      className="shrink-0 text-gray-400"
                      aria-hidden="true"
                    />
                    {formatDate(order.createdAt)}
                  </span>

                  <span className="text-gray-300" aria-hidden="true">
                    &middot;
                  </span>

                  <span className="inline-flex items-center gap-1.5">
                    <ShoppingBag
                      size={13}
                      className="shrink-0 text-gray-400"
                      aria-hidden="true"
                    />
                    {totalQuantity} {totalQuantity === 1 ? "item" : "items"}
                  </span>

                  <span className="text-gray-300" aria-hidden="true">
                    &middot;
                  </span>

                  <span className="inline-flex min-w-0 items-center gap-1.5">
                    <MapPin
                      size={13}
                      className="shrink-0 text-gray-400"
                      aria-hidden="true"
                    />
                    <span dir="auto" className="wrap-break-words">
                      {order.shippingAddress.city}
                    </span>
                  </span>
                </div>
              </div>

              {/* Payment method */}
              <div className="flex w-16 shrink-0 flex-col items-center gap-1 sm:w-20">
                <span
                  title={paymentMethodLabel(order.paymentMethodType)}
                  aria-label={paymentMethodLabel(order.paymentMethodType)}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${
                    isCash
                      ? "bg-[#f3f4f6] text-[#4b5563]"
                      : "bg-[#f4e9ff] text-[#a855f7]"
                  }`}
                >
                  <PaymentIcon
                    size={19}
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                </span>

                <span className="px-0.5 text-center text-[9px] font-medium leading-tight text-gray-400 sm:text-[10px]">
                  {paymentMethodLabel(order.paymentMethodType)}
                </span>
              </div>
            </div>

            <div className="mt-auto flex items-end justify-between gap-3 pt-3">
              <p className="flex min-w-0 items-baseline gap-1.5">
                <span className="text-2xl font-extrabold leading-none tracking-tight text-[#0f172a] sm:text-[28px]">
                  {formatAmount(order.totalOrderPrice)}
                </span>

                <span className="text-[10px] font-medium text-gray-400 sm:text-xs">
                  EGP
                </span>
              </p>

              <button
                type="button"
                onClick={() => setIsOpen((open) => !open)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className={`flex h-10 min-w-26 shrink-0 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 focus-visible:ring-offset-2 sm:h-11 ${
                  isOpen
                    ? "bg-[#12a150] text-white shadow-[0_10px_22px_-8px_rgba(18,161,80,0.75)] hover:bg-[#0f8b44]"
                    : "bg-[#f3f4f6] text-[#374151] hover:bg-gray-200"
                }`}
              >
                {isOpen ? "Hide" : "Details"}

                {isOpen ? (
                  <ChevronUp size={16} aria-hidden="true" />
                ) : (
                  <ChevronDown size={16} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {isOpen ? (
        <div
          id={panelId}
          className="border-t border-emerald-100/80 bg-[#f6fcf8] px-3 pb-3 sm:px-4 sm:pb-4 lg:px-5 lg:pb-5"
        >
          <div className="flex items-center gap-2 px-1.5 py-3.5 sm:px-2 sm:py-4">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-100 text-emerald-600">
              <ClipboardList size={14} aria-hidden="true" />
            </span>

            <h3 className="text-sm font-bold text-[#1f2937]">Order Items</h3>
          </div>

          <div className="space-y-2.5 sm:space-y-3">
            {order.cartItems.map((item) => (
              <div
                key={item._id}
                className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3 sm:gap-4 sm:p-4"
              >
                <Link
                  href={`/products/${encodeURIComponent(item.product._id)}`}
                  className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-[#f7f9fa] transition hover:border-emerald-200 sm:h-16 sm:w-16"
                >
                  <Image
                    src={item.product.imageCover}
                    alt={item.product.title}
                    width={128}
                    height={128}
                    unoptimized
                    className="h-full w-full object-contain p-1.5"
                  />
                </Link>

                <div className="min-w-0 flex-1">
                  <Link
                    href={`/products/${encodeURIComponent(item.product._id)}`}
                    className="line-clamp-2 text-sm font-semibold leading-snug text-[#111827] transition hover:text-emerald-600 sm:text-[15px]"
                  >
                    {item.product.title}
                  </Link>

                  <p className="mt-1 text-[11px] text-gray-500 sm:text-xs">
                    {item.count} &times; {formatPrice(item.price)}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-sm font-bold leading-tight text-[#111827] sm:text-[15px]">
                    {formatAmount(item.price * item.count)}
                  </p>

                  <p className="text-[9px] font-medium text-gray-400 sm:text-[10px]">
                    EGP
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3.5 grid gap-3 sm:mt-4 md:grid-cols-2">
            {/* Delivery address */}
            <div className="rounded-2xl border border-gray-100 bg-white p-4 sm:p-5">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sky-50 text-sky-500">
                  <MapPin size={13} aria-hidden="true" />
                </span>

                <h4 className="text-sm font-semibold text-[#1f2937]">
                  Delivery Address
                </h4>
              </div>

              <p
                dir="auto"
                className="mt-3.5 wrap-break-words text-[15px] font-semibold leading-snug text-[#1f2937]"
              >
                {order.shippingAddress.city}
              </p>

              <p
                dir="auto"
                className="mt-1.5 wrap-break-words text-sm leading-6 text-gray-500"
              >
                {order.shippingAddress.details}
              </p>

              <p className="mt-2.5 flex items-center gap-1.5 text-sm text-gray-500">
                <Phone
                  size={13}
                  className="shrink-0 text-gray-400"
                  aria-hidden="true"
                />
                <span dir="ltr">{order.shippingAddress.phone}</span>
              </p>
            </div>

            {/* Order summary */}
            <div className="rounded-2xl border border-[#faedbf] bg-[#fef8e2] p-4 sm:p-5">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-400 text-white">
                  <ShoppingBag size={12} aria-hidden="true" />
                </span>

                <h4 className="text-sm font-semibold text-[#1f2937]">
                  Order Summary
                </h4>
              </div>

              <dl className="mt-3.5 space-y-2 text-[13px] sm:text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[#5b5a55]">Subtotal</dt>
                  <dd className="font-medium text-[#1f2937]">
                    {formatPrice(subtotal)}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[#5b5a55]">Shipping</dt>
                  <dd className="font-medium text-[#1f2937]">
                    {order.shippingPrice === 0
                      ? "Free"
                      : formatPrice(order.shippingPrice)}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[#5b5a55]">Tax</dt>
                  <dd className="font-medium text-[#1f2937]">
                    {formatPrice(order.taxPrice)}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[#5b5a55]">Payment</dt>
                  <dd className="text-right font-medium text-[#1f2937]">
                    {paymentMethodLabel(order.paymentMethodType)}
                  </dd>
                </div>
              </dl>

              <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#f1e2ae] pt-3">
                <span className="text-sm font-bold text-[#1f2937]">Total</span>

                <span className="flex items-baseline gap-1">
                  <span className="text-[17px] font-extrabold tracking-tight text-[#111827]">
                    {formatAmount(order.totalOrderPrice)}
                  </span>

                  <span className="text-[10px] font-semibold text-[#8a7a43]">
                    EGP
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </article>
  );
}

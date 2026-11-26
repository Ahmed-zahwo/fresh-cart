"use client";

import { useEffect, useRef, useState } from "react";
import {
  Package,
  Star,
  Truck,
  Check,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import type { Product } from "@/types/product";

type TabKey = "details" | "reviews" | "shipping";

const features = [
  "Premium Quality Product",
  "100% Authentic Guarantee",
  "Fast & Secure Packaging",
  "Quality Tested",
];
// الـ API مبيرجعش توزيع النجوم، فدي قيم تجريبية لحد ما تربطها بداتا حقيقية
const ratingDistribution = [
  { stars: 5, percent: 25 },
  { stars: 4, percent: 60 },
  { stars: 3, percent: 25 },
  { stars: 2, percent: 5 },
  { stars: 1, percent: 5 },
];

const shippingPoints = [
  "Free shipping on orders over $50",
  "Standard delivery: 3-5 business days",
  "Express delivery available (1-2 business days)",
  "Track your order in real-time",
];

const returnPoints = [
  "30-day hassle-free returns",
  "Full refund or exchange available",
  "Free return shipping on defective items",
  "Easy online return process",
];

function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5 text-sm text-gray-700">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5">
          <Check size={16} className="mt-0.5 shrink-0 text-green-600" />
          {item}
        </li>
      ))}
    </ul>
  );
}

export default function ProductTabs({ product }: { product: Product }) {
  const [tab, setTab] = useState<TabKey>("details");
  const [panelSettled, setPanelSettled] = useState(true);
  const panelFrame = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (panelFrame.current !== null) {
        window.cancelAnimationFrame(panelFrame.current);
      }
    },
    [],
  );

  function selectTab(nextTab: TabKey) {
    if (nextTab === tab) return;

    setTab(nextTab);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    setPanelSettled(false);
    if (panelFrame.current !== null) {
      window.cancelAnimationFrame(panelFrame.current);
    }

    panelFrame.current = window.requestAnimationFrame(() => {
      panelFrame.current = window.requestAnimationFrame(() => {
        setPanelSettled(true);
        panelFrame.current = null;
      });
    });
  }

  const rating = Math.round(product.ratingsAverage);

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: "details", label: "Product Details", icon: <Package size={15} /> },
    {
      key: "reviews",
      label: `Reviews (${product.ratingsQuantity})`,
      icon: <Star size={15} className="fill-current" />,
    },
    { key: "shipping", label: "Shipping & Returns", icon: <Truck size={15} /> },
  ];

  const info = [
    ["Category", product.category?.name],
    ["Subcategory", product.subcategory?.[0]?.name],
    ["Brand", product.brand?.name],
    ["Items Sold", `${product.sold}+ sold`],
  ].filter(([, v]) => v);

  return (
    <section className="mt-8 rounded-xl border border-gray-100 bg-white shadow-sm">
      {/* Tab buttons */}
      <div className="flex overflow-x-auto border-b border-gray-200">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => selectTab(t.key)}
            className={`flex shrink-0 items-center gap-2 border-b-2 px-5 py-4 text-sm font-medium transition-colors motion-fast ${
              tab === t.key
                ? "border-green-600 bg-green-50/40 text-green-600"
                : "border-transparent text-gray-600 hover:text-gray-900"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      <div
        className={`p-4 transition-[opacity,transform] motion-ui sm:p-6 ${
          panelSettled
            ? "translate-y-0 opacity-100"
            : "translate-y-1 opacity-90"
        }`}
      >
        {/* ========== Product Details ========== */}
        {tab === "details" && (
          <>
            <h3 className="mb-3 text-base font-bold text-gray-900">
              About this Product
            </h3>
            <p className="whitespace-pre-line text-sm leading-7 text-gray-600">
              {product.description}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-lg bg-gray-50 p-5">
                <h4 className="mb-3 text-sm font-semibold text-gray-900">
                  Product Information
                </h4>
                <dl className="space-y-2 text-sm">
                  {info.map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4">
                      <dt className="text-gray-500">{k}</dt>
                      <dd className="text-right font-medium text-gray-900">
                        {v}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="rounded-lg bg-gray-50 p-5">
                <h4 className="mb-3 text-sm font-semibold text-gray-900">
                  Key Features
                </h4>
                <CheckList items={features} />
              </div>
            </div>
          </>
        )}

        {/* ========== Reviews ========== */}
        {tab === "reviews" && (
          <div>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-10">
              {/* Average */}
              <div className="flex shrink-0 flex-col items-center text-center sm:w-44">
                <span className="text-5xl font-extrabold text-gray-900">
                  {product.ratingsAverage}
                </span>
                <div className="mt-2 flex">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      size={18}
                      className={`text-yellow-400 ${
                        n <= rating ? "fill-yellow-400" : ""
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-2 text-sm text-gray-500">
                  Based on {product.ratingsQuantity} reviews
                </p>
              </div>

              {/* Distribution */}
              <div className="flex-1 space-y-3">
                {ratingDistribution.map(({ stars, percent }) => (
                  <div key={stars} className="flex items-center gap-3 text-sm">
                    <span className="w-12 shrink-0 text-gray-600">
                      {stars} star
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200">
                      <div
                        className="h-full rounded-full bg-yellow-400"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="w-10 shrink-0 text-right text-gray-500">
                      {percent}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="my-6 border-t border-gray-200" />

            {/* Empty state */}
            <div className="flex flex-col items-center py-8 text-center">
              <Star size={44} className="fill-gray-300 text-gray-300" />
              <p className="mt-4 text-sm text-gray-600 sm:text-base">
                Customer reviews will be displayed here.
              </p>
              <button
                type="button"
                className="mt-4 text-sm font-medium text-green-600 hover:text-green-700 sm:text-base"
              >
                Write a Review
              </button>
            </div>
          </div>
        )}

        {/* ========== Shipping & Returns ========== */}
        {tab === "shipping" && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="rounded-xl bg-linear-to-br from-green-50 to-emerald-50 p-5 sm:p-6">
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-600 text-white">
                    <Truck size={22} />
                  </span>
                  <h4 className="text-base font-bold text-gray-900">
                    Shipping Information
                  </h4>
                </div>
                <CheckList items={shippingPoints} />
              </div>

              <div className="rounded-xl bg-linear-to-br from-green-50 to-emerald-50 p-5 sm:p-6">
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-600 text-white">
                    <RotateCcw size={22} />
                  </span>
                  <h4 className="text-base font-bold text-gray-900">
                    Returns &amp; Refunds
                  </h4>
                </div>
                <CheckList items={returnPoints} />
              </div>
            </div>

            <div className="flex items-start gap-4 rounded-xl bg-gray-50 p-5 sm:items-center sm:p-6">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gray-200 text-gray-600 sm:h-14 sm:w-14">
                <ShieldCheck size={24} />
              </span>
              <div>
                <h4 className="text-base font-bold text-gray-900">
                  Buyer Protection Guarantee
                </h4>
                <p className="mt-1 text-sm text-gray-600">
                  Get a full refund if your order doesn&apos;t arrive or
                  isn&apos;t as described. We ensure your shopping experience is
                  safe and secure.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

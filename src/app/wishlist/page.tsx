"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Heart, RefreshCw } from "lucide-react";

import WishlistItem from "@/components/wishlist/WishlistItem";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";

export default function WishlistPage() {
  const router = useRouter();
  const { isLoggedIn, isAuthReady } = useAuth();

  const {
    wishlistItems,
    wishlistCount,
    isReady: isWishlistReady,
    isLoading,
    loadError,
    refreshWishlist,
  } = useWishlist();
  const [isRetrying, setIsRetrying] = useState(false);
  const retryInFlightRef = useRef(false);

  useEffect(() => {
    if (!isAuthReady || isLoggedIn) return;

    router.replace(`/login?redirect=${encodeURIComponent("/wishlist")}`);
  }, [isAuthReady, isLoggedIn, router]);

  const isEmpty = wishlistItems.length === 0;
  const showLoading = !isAuthReady || !isLoggedIn || (isLoading && isEmpty);
  const hasKnownWishlistCount =
    isAuthReady &&
    isLoggedIn &&
    isWishlistReady &&
    !(isEmpty && (loadError || isLoading));

  const savedLabel = hasKnownWishlistCount
    ? `${wishlistCount} ${wishlistCount === 1 ? "item" : "items"} saved`
    : loadError && !isLoading && isAuthReady && isLoggedIn
      ? "Wishlist count unavailable"
      : "Loading saved items...";

  async function handleRetry() {
    if (retryInFlightRef.current || isLoading) return;

    retryInFlightRef.current = true;
    setIsRetrying(true);

    try {
      await refreshWishlist();
    } finally {
      retryInFlightRef.current = false;
      setIsRetrying(false);
    }
  }

  const isRetryPending = isRetrying || isLoading;

  return (
    <main className="flex-1 bg-[#f8f9fa] px-4 py-7 md:py-10">
      <div className="mx-auto w-full max-w-[1140px]">
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-2 text-xs text-gray-500"
        >
          <Link href="/" className="transition hover:text-primary">
            Home
          </Link>

          <span>/</span>

          <span className="font-medium text-gray-900">Wishlist</span>
        </nav>

        <div className="mb-7 flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500">
            <Heart size={24} className="fill-current" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-900 md:text-[28px] md:leading-9">
              My Wishlist
            </h1>

            <p className="mt-0.5 text-sm text-gray-500">{savedLabel}</p>
          </div>
        </div>

        {showLoading ? (
          <section
            role="status"
            aria-busy="true"
            aria-label="Loading your wishlist"
            className="flex flex-col items-center justify-center rounded-2xl border border-[#e6e9ee] bg-white px-4 py-16 shadow-sm md:py-20"
          >
            <div aria-hidden="true" className="h-10 w-10 animate-spin rounded-full border-4 border-green-100 border-t-primary" />

            <p className="mt-4 text-sm font-medium text-gray-600">
              Loading your wishlist...
            </p>
          </section>
        ) : loadError && isEmpty ? (
          <section
            role="alert"
            className="rounded-2xl border border-red-100 bg-white px-5 py-12 text-center shadow-sm md:py-16"
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
              <RefreshCw size={26} />
            </div>

            <h2 className="text-xl font-bold text-gray-900">
              Unable to Load Your Wishlist
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              {loadError}
            </p>

            <button
              type="button"
              onClick={() => void handleRetry()}
              disabled={isRetryPending}
              aria-busy={isRetryPending}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
            >
              <RefreshCw
                size={16}
                aria-hidden="true"
                className={isRetryPending ? "animate-spin" : ""}
              />
              {isRetryPending ? "Retrying..." : "Try Again"}
            </button>
          </section>
        ) : isEmpty ? (
          <section className="rounded-2xl border border-[#e6e9ee] bg-white px-5 py-14 text-center shadow-sm md:py-16">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-red-50 text-red-400">
              <Heart size={34} />
            </div>

            <h2 className="text-xl font-bold text-gray-900">
              Your Wishlist is Empty
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
              Save the products you love and find them here anytime.
            </p>

            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
            >
              <ArrowLeft size={16} />
              Continue Shopping
            </Link>
          </section>
        ) : (
          <>
            {loadError && (
              <div
                role="alert"
                className="mb-5 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 sm:flex-row sm:items-center sm:justify-between"
              >
                <span>{loadError}</span>

                <button
                  type="button"
                  onClick={() => void handleRetry()}
                  disabled={isRetryPending}
                  aria-busy={isRetryPending}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                >
                  <RefreshCw
                    size={14}
                    aria-hidden="true"
                    className={isRetryPending ? "animate-spin" : ""}
                  />
                  {isRetryPending ? "Retrying..." : "Try Again"}
                </button>
              </div>
            )}

            <section
              aria-busy={isLoading}
              className="md:overflow-hidden md:rounded-2xl md:border md:border-[#e6e9ee] md:bg-white md:shadow-sm"
            >
              <div className="hidden grid-cols-[minmax(0,1fr)_110px_110px_210px] gap-3 border-b border-gray-100 bg-[#f8fafc] px-4 py-3.5 text-[13px] text-gray-500 md:grid xl:grid-cols-[minmax(0,1fr)_170px_170px_250px] xl:gap-4 xl:px-7">
                <span>Product</span>
                <span>Price</span>
                <span>Status</span>
                <span>Actions</span>
              </div>

              <div className="space-y-3 md:space-y-0 md:divide-y md:divide-gray-100">
                {wishlistItems.map((product) => (
                  <WishlistItem key={product._id} product={product} />
                ))}
              </div>
            </section>

            <div className="mt-6">
              <Link
                href="/products"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-green-600 transition hover:text-green-700"
              >
                <ArrowLeft size={15} />
                Continue Shopping
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

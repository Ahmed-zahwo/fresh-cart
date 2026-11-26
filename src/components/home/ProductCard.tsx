
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Star, Plus, Heart, RefreshCw, Eye, Check } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import type { Product } from "@/types/product";

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart, isSyncing } = useCart();
  const { isLoggedIn, isAuthReady } = useAuth();
  const {
    isSaved,
    isProductPending,
    wishlistCount,
    isReady: isWishlistReady,
    isLoading: isWishlistLoading,
    loadError: wishlistLoadError,
    mutationErrors,
    addToWishlist,
    removeFromWishlist,
  } = useWishlist();
  const router = useRouter();
  const pathname = usePathname();

  const [isAdded, setIsAdded] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState("");

  const saved = isSaved(product._id);
  const wishlistPending = isProductPending(product._id);
  const wishlistMutationError = mutationErrors[product._id];
  const wishlistDataKnown =
    isAuthReady &&
    isWishlistReady &&
    !(wishlistCount === 0 && (wishlistLoadError || isWishlistLoading));
  const wishlistStatusLoading =
    !isAuthReady ||
    (isLoggedIn &&
      (!isWishlistReady || (isWishlistLoading && wishlistCount === 0)));
  const wishlistUnavailable =
    isLoggedIn &&
    isAuthReady &&
    isWishlistReady &&
    Boolean(wishlistLoadError && wishlistCount === 0 && !isWishlistLoading);
  const wishlistActionDisabled =
    !isAuthReady || (isLoggedIn && !wishlistDataKnown) || wishlistPending;

  function handleWishlistToggle(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();

    if (!isAuthReady) return;

    if (!isLoggedIn) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    if (!wishlistDataKnown || wishlistPending) return;

    if (saved) {
      void removeFromWishlist(product._id);
    } else {
      void addToWishlist(product._id);
    }
  }

  async function handleAddToCart() {
    if (product.quantity <= 0 || isAdding || isSyncing) return;

    setIsAdding(true);
    setError("");

    try {
      await addToCart(product);

      setIsAdded(true);

      window.setTimeout(() => {
        setIsAdded(false);
      }, 1000);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not add product."
      );
    } finally {
      setIsAdding(false);
    }
  }

  const hasDiscount =
    product.priceAfterDiscount !== undefined &&
    product.priceAfterDiscount < product.price;

  const finalPrice = hasDiscount ? product.priceAfterDiscount! : product.price;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[11px] border border-[#e0e4eb] bg-white p-3 transition-shadow motion-ui hover:shadow-md sm:p-5">
      {/* Product Image */}
      <div className="relative mb-3 aspect-square w-full overflow-hidden rounded-lg bg-white">
        <Link href={`/products/${product._id}`} className="absolute inset-0">
          <Image
            src={product.imageCover}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-contain p-2 transition-transform motion-ui group-hover:scale-105"
          />
        </Link>

        {/* Discount Badge */}
        {hasDiscount && (
          <span className="absolute left-1 top-1 z-10 rounded-md bg-red-500 px-2 py-1 text-xs font-semibold text-white">
            -{Math.round(((product.price - finalPrice) / product.price) * 100)}%
          </span>
        )}

        {/* Action Buttons */}
        <div className="absolute right-1 top-1 z-20 flex flex-col gap-2">
          <button
            type="button"
            aria-label={
              wishlistStatusLoading
                ? "Loading wishlist status"
                : wishlistUnavailable
                  ? "Wishlist state unavailable; visit Wishlist to retry"
                  : saved
                    ? "Remove from wishlist"
                    : "Add to wishlist"
            }
            aria-pressed={wishlistDataKnown ? saved : undefined}
            aria-busy={wishlistStatusLoading || wishlistPending}
            title={
              wishlistUnavailable
                ? "Wishlist state is unavailable. Visit Wishlist to retry."
                : undefined
            }
            disabled={wishlistActionDisabled}
            onClick={handleWishlistToggle}
            className={`flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-md transition-colors motion-fast disabled:cursor-wait ${
              saved
                ? "text-red-500 hover:bg-red-50"
                : "text-[#526071] hover:bg-green-600 hover:text-white"
            }`}
          >
            {wishlistPending || wishlistStatusLoading ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
              <Heart
                size={19}
                className={`transition-colors motion-fast ${
                  saved ? "fill-red-500" : ""
                }`}
              />
            )}
          </button>

          <button
            type="button"
            aria-label="Refresh product"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#526071] shadow-md transition-colors motion-fast hover:bg-green-600 hover:text-white"
          >
            <RefreshCw size={19} />
          </button>

          <Link
            href={`/products/${product._id}`}
            aria-label="View product"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#526071] shadow-md transition-colors motion-fast hover:bg-green-600 hover:text-white"
          >
            <Eye size={19} />
          </Link>
        </div>
      </div>

      {/* Product Information */}
      <div className="mt-auto flex flex-col">
        <p className="mb-1 text-sm font-medium text-[#64748b]">
          {product.category?.name}
        </p>

        <Link href={`/products/${product._id}`}>
          <h3 className="mb-2 line-clamp-2 min-h-6 text-base font-medium text-[#172b4d] transition-colors motion-fast hover:text-green-600 sm:text-lg">
            {product.title}
          </h3>
        </Link>

        {/* Rating */}
        <div className="mb-4 flex flex-wrap items-center gap-1.5">
          <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, index) => (
              <Star
                key={index}
                size={20}
                strokeWidth={1.5}
                className={
                  index < Math.round(product.ratingsAverage)
                    ? "fill-[#ffb800] text-[#ffb800]"
                    : "fill-white text-[#ffb800]"
                }
              />
            ))}
          </div>

          <span className="text-sm text-[#64748b]">
            {product.ratingsAverage.toFixed(1)} ({product.ratingsQuantity})
          </span>
        </div>

        {/* Price & Add Button */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <span className="text-lg font-bold text-[#172b4d] sm:text-xl">
              {finalPrice} EGP
            </span>

            {hasDiscount && (
              <span className="text-xs text-gray-400 line-through">
                {product.price} EGP
              </span>
            )}
          </div>

          <button
            type="button"
            aria-label="Add to cart"
            disabled={product.quantity <= 0 || isAdding || isSyncing}
            onClick={handleAddToCart}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white shadow-sm transition-[transform,background-color] motion-ui hover:scale-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 ${
              isAdded ? "bg-green-800" : "bg-[#16a34a] hover:bg-[#15803d]"
            }`}
          >
            {isAdding ? (
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : isAdded ? (
              <Check size={23} strokeWidth={2.5} />
            ) : (
              <Plus size={25} strokeWidth={2.5} />
            )}
          </button>
        </div>

        {wishlistMutationError && (
          <p className="mt-2 text-xs text-red-600" role="alert">
            Wishlist update failed: {wishlistMutationError}
          </p>
        )}

        {error && (
          <p className="mt-2 text-xs text-red-600" role="alert">
            {error}
          </p>
        )}
      </div>
    </article>
  );
}

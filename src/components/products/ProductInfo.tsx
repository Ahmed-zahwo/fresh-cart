
"use client";

import { useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Star,
  Minus,
  Plus,
  ShoppingCart,
  Zap,
  Heart,
  Share2,
  Truck,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import type { Product } from "@/types/product";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

export default function ProductInfo({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const cartActionInFlightRef = useRef(false);

  const { isLoggedIn, isAuthReady } = useAuth();
  const { addToCart, isSyncing } = useCart();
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

  function handleWishlistToggle() {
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

  const hasDiscount =
    product.priceAfterDiscount !== undefined &&
    product.priceAfterDiscount < product.price;

  const finalPrice = hasDiscount ? product.priceAfterDiscount! : product.price;
  const inStock = product.quantity > 0;
  const rating = Math.round(product.ratingsAverage);

  async function handleCartAction(buyNow = false) {
    if (!inStock || cartActionInFlightRef.current || isSyncing) return;

    cartActionInFlightRef.current = true;
    setIsAdding(true);
    setError("");
    setSuccess(false);

    try {
      await addToCart(product, qty);

      if (buyNow) {
        router.push("/checkout");
        return;
      }

      setSuccess(true);

      window.setTimeout(() => {
        setSuccess(false);
      }, 2000);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not add product."
      );
    } finally {
      cartActionInFlightRef.current = false;
      setIsAdding(false);
    }
  }

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: product.title, url: location.href });
      } else {
        await navigator.clipboard.writeText(location.href);
      }
    } catch {
      /* user cancelled */
    }
  };

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
      {/* Badges */}
      <div className="mb-3 flex flex-wrap gap-2">
        <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
          {product.category?.name}
        </span>
        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
          {product.brand?.name}
        </span>
      </div>

      <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
        {product.title}
      </h1>

      {/* Rating */}
      <div className="mt-3 flex items-center gap-2 text-sm">
        <div className="flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <Star
              key={n}
              size={16}
              className={
                n <= rating
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-yellow-400"
              }
            />
          ))}
        </div>
        <span className="text-gray-600">
          {product.ratingsAverage} ({product.ratingsQuantity} reviews)
        </span>
      </div>

      {/* Price */}
      <div className="mt-4 flex flex-wrap items-baseline gap-3">
        <span className="text-2xl font-bold text-gray-900 sm:text-3xl">
          {finalPrice.toLocaleString("en-EG")} EGP
        </span>
        {hasDiscount && (
          <span className="text-base text-gray-400 line-through">
            {product.price.toLocaleString("en-EG")} EGP
          </span>
        )}
      </div>

      {/* Stock */}
      <span
        className={`mt-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
          inStock ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"
        }`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            inStock ? "bg-green-500" : "bg-red-500"
          }`}
        />
        {inStock ? "In Stock" : "Out of Stock"}
      </span>

      <div className="my-5 border-t border-gray-100" />

      <p className="line-clamp-3 text-sm text-gray-600">
        {product.description}
      </p>

      {/* Quantity */}
      <div className="mt-5">
        <p className="mb-2 text-sm text-gray-700">Quantity</p>
        <div className="flex items-center gap-4">
          <div className="flex items-center overflow-hidden rounded-lg border border-gray-300">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={qty <= 1}
              onClick={() => setQty((q) => q - 1)}
              className="px-3 py-3 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
            >
              <Minus size={16} />
            </button>
            <span className="w-12 text-center text-sm font-medium">{qty}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={qty >= product.quantity}
              onClick={() => setQty((q) => q + 1)}
              className="px-3 py-3 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
            >
              <Plus size={16} />
            </button>
          </div>
          <span className="text-xs text-gray-500">
            {product.quantity} available
          </span>
        </div>
      </div>

      {/* Total */}
      <div className="mt-5 flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3">
        <span className="text-sm text-gray-600">Total Price:</span>
        <span className="text-lg font-bold text-green-600 sm:text-xl">
          {(finalPrice * qty).toLocaleString("en-EG", {
            minimumFractionDigits: 2,
          })}{" "}
          EGP
        </span>
      </div>

      {/* Actions */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          disabled={!inStock || isAdding || isSyncing}
          aria-busy={isAdding}
          onClick={() => void handleCartAction()}
          className="flex items-center justify-center gap-2 rounded-lg bg-green-600 py-3 text-sm font-semibold text-white shadow-md shadow-green-600/20 transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isAdding ? (
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
            />
          ) : (
            <ShoppingCart size={16} />
          )}
          <span aria-live="polite" aria-atomic="true">
            {isAdding
              ? "Adding..."
              : success
                ? "Added Successfully"
                : "Add to Cart"}
          </span>
        </button>

        <button
          type="button"
          disabled={!inStock || isAdding || isSyncing}
          aria-busy={isAdding}
          onClick={() => void handleCartAction(true)}
          className="flex items-center justify-center gap-2 rounded-lg bg-gray-900 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isAdding ? (
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
            />
          ) : (
            <Zap size={16} />
          )}
          <span>{isAdding ? "Adding..." : "Buy Now"}</span>
        </button>
      </div>

      {error && (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      {/* Wishlist & Share */}
      <div className="mt-3 flex gap-3">
        <button
          type="button"
          onClick={handleWishlistToggle}
          disabled={wishlistActionDisabled}
          aria-pressed={wishlistDataKnown ? saved : undefined}
          aria-busy={wishlistStatusLoading || wishlistPending}
          aria-label={
            wishlistStatusLoading
              ? "Loading wishlist status"
              : wishlistUnavailable
                ? "Wishlist state unavailable; visit Wishlist to retry"
                : undefined
          }
          title={
            wishlistUnavailable
              ? "Wishlist state is unavailable. Visit Wishlist to retry."
              : undefined
          }
          className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 py-3 text-sm text-gray-700 transition hover:bg-gray-50 disabled:cursor-wait"
        >
          {wishlistPending || wishlistStatusLoading ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-400 border-t-transparent" />
          ) : (
            <Heart
              size={16}
              className={saved ? "fill-red-500 text-red-500" : ""}
            />
          )}
          {wishlistPending
            ? "Updating..."
            : wishlistStatusLoading
              ? "Loading Wishlist..."
              : wishlistUnavailable
                ? "Wishlist unavailable"
                : saved
                  ? "In Wishlist"
                  : "Add to Wishlist"}
        </button>
        <button
          type="button"
          onClick={handleShare}
          aria-label="Share"
          className="rounded-lg border border-gray-300 px-4 text-gray-700 transition hover:bg-gray-50"
        >
          <Share2 size={16} />
        </button>
      </div>

      {wishlistMutationError && (
        <p className="mt-2 text-sm text-red-600" role="alert">
          Wishlist update failed: {wishlistMutationError}
        </p>
      )}

      {/* Perks */}
      <div className="mt-6 grid grid-cols-1 gap-4 border-t border-gray-100 pt-5 sm:grid-cols-3">
        {[
          { icon: Truck, title: "Free Delivery", sub: "Orders over $50" },
          { icon: RotateCcw, title: "30 Days Return", sub: "Money back" },
          { icon: ShieldCheck, title: "Secure Payment", sub: "100% Protected" },
        ].map(({ icon: Icon, title, sub }) => (
          <div key={title} className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-600">
              <Icon size={18} />
            </span>
            <div>
              <p className="text-xs font-semibold text-gray-800">{title}</p>
              <p className="text-[11px] text-gray-500">{sub}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

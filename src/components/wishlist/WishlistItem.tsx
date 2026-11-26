"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Loader2, ShoppingCart, Trash2 } from "lucide-react";

import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import type { Product } from "@/types/product";

function formatPrice(price: number) {
  return `${price.toLocaleString("en-EG", {
    maximumFractionDigits: 0,
  })} EGP`;
}

export default function WishlistItem({ product }: { product: Product }) {
  const { addToCart, isSyncing } = useCart();
  const { removeFromWishlist, isProductPending, mutationErrors } = useWishlist();

  const [isAdding, setIsAdding] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const [actionError, setActionError] = useState("");

  const isPending = isProductPending(product._id);
  const wishlistMutationError = mutationErrors[product._id];
  const isInStock = product.quantity > 0;

  const hasDiscount =
    product.priceAfterDiscount !== undefined &&
    product.priceAfterDiscount < product.price;

  const finalPrice = hasDiscount ? product.priceAfterDiscount! : product.price;

  async function handleAddToCart() {
    if (!isInStock || isAdding || isSyncing || isPending) return;

    setIsAdding(true);
    setActionError("");

    try {
      await addToCart(product);

      setIsAdded(true);

      window.setTimeout(() => {
        setIsAdded(false);
      }, 1200);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Could not add product."
      );
    } finally {
      setIsAdding(false);
    }
  }

  function handleRemove() {
    if (isPending) return;

    void removeFromWishlist(product._id);
  }

  const productHref = `/products/${product._id}`;

  const image = (sizeClassName: string) => (
    <Link
      href={productHref}
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-white ${sizeClassName}`}
    >
      <Image
        src={product.imageCover}
        alt={product.title}
        width={72}
        height={72}
        unoptimized
        className="h-full w-full object-contain p-1.5"
      />
    </Link>
  );

  const title = (titleClassName: string, categoryClassName: string) => (
    <div className="min-w-0">
      <Link href={productHref} className={titleClassName}>
        {product.title}
      </Link>

      <p className={categoryClassName}>{product.category?.name}</p>
    </div>
  );

  const status = (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
        isInStock
          ? "bg-green-50 text-green-700"
          : "bg-gray-100 text-gray-500"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isInStock ? "bg-green-500" : "bg-gray-400"
        }`}
      />

      {isInStock ? "In Stock" : "Out of Stock"}
    </span>
  );

  const addButton = (className: string) => (
    <button
      type="button"
      onClick={handleAddToCart}
      disabled={!isInStock || isAdding || isSyncing || isPending}
      className={`inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
        isAdded
          ? "bg-green-800"
          : "bg-[#16a34a] hover:bg-[#15803d]"
      } ${className}`}
    >
      {isAdding ? (
        <Loader2 size={16} className="animate-spin" />
      ) : isAdded ? (
        <Check size={16} />
      ) : (
        <ShoppingCart size={16} />
      )}

      {isAdding ? "Adding..." : isAdded ? "Added" : "Add to Cart"}
    </button>
  );

  const removeButton = (
    <button
      type="button"
      onClick={handleRemove}
      disabled={isPending}
      aria-label={
        isPending
          ? `Removing ${product.title} from wishlist`
          : `Remove ${product.title} from wishlist`
      }
      aria-busy={isPending}
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {isPending ? (
        <Loader2 size={16} className="animate-spin" />
      ) : (
        <Trash2 size={16} />
      )}
    </button>
  );

  const mobilePrice = (
    <p className="text-sm">
      <span className="text-gray-500">Price: </span>

      <span className="font-bold text-gray-900">
        {formatPrice(finalPrice)}
      </span>

      {hasDiscount && (
        <span className="ml-2 text-xs font-normal text-gray-400 line-through">
          {formatPrice(product.price)}
        </span>
      )}
    </p>
  );

  const desktopPrice = (
    <div className="text-[15px] font-bold text-gray-900 lg:text-base">
      {formatPrice(finalPrice)}

      {hasDiscount && (
        <span className="mt-0.5 block text-xs font-normal text-gray-400 line-through">
          {formatPrice(product.price)}
        </span>
      )}
    </div>
  );

  return (
    <article>
      {/* Mobile */}
      <div className="rounded-2xl border border-[#e6e9ee] bg-white p-4 shadow-sm md:hidden">
        <div className="flex items-start gap-3">
          {image("h-14 w-14")}

          {title(
            "line-clamp-2 text-sm font-semibold leading-5 text-gray-900 transition hover:text-green-600",
            "mt-1 text-xs text-gray-400"
          )}
        </div>

        <div className="mt-3 space-y-1.5">
          {mobilePrice}

          <p className="flex items-center gap-1.5 text-xs text-gray-500">
            Status: {status}
          </p>
        </div>

        <div className="mt-3 flex items-center gap-2">
          {addButton("flex-1")}
          {removeButton}
        </div>

        {actionError && (
          <p className="mt-2 text-xs text-red-600" role="alert">
            {actionError}
          </p>
        )}

        {wishlistMutationError && (
          <p className="mt-2 text-xs text-red-600" role="alert">
            {wishlistMutationError}
          </p>
        )}
      </div>

      {/* Desktop and tablet */}
      <div className="hidden md:grid md:grid-cols-[minmax(0,1fr)_110px_110px_210px] md:items-center md:gap-3 md:px-4 md:py-5 xl:grid-cols-[minmax(0,1fr)_170px_170px_250px] xl:gap-4 xl:px-7">
        <div className="flex min-w-0 items-center gap-4">
          {image("h-16 w-16")}

          {title(
            "line-clamp-2 text-[15px] font-semibold leading-6 text-gray-900 transition hover:text-green-600 xl:text-base",
            "mt-0.5 text-[13px] text-gray-400"
          )}
        </div>

        {desktopPrice}

        <div>{status}</div>

        <div className="flex items-center gap-2">
          {addButton("shrink-0 px-6")}
          {removeButton}
        </div>

        {actionError && (
          <p className="col-span-4 text-xs text-red-600" role="alert">
            {actionError}
          </p>
        )}

        {wishlistMutationError && (
          <p className="col-span-4 text-xs text-red-600" role="alert">
            {wishlistMutationError}
          </p>
        )}
      </div>
    </article>
  );
}

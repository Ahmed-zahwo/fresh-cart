
"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  LockKeyhole,
  LoaderCircle,
  ShieldCheck,
  Tag,
  User,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

function formatPrice(price: number) {
  return `${price.toLocaleString("en-EG", {
    maximumFractionDigits: 0,
  })} EGP`;
}

type CartAction =
  | { type: "quantity"; productId: string; direction: "increase" | "decrease" }
  | { type: "remove"; productId: string }
  | { type: "clear" };

export default function CartPage() {
  const { sessionIdentity } = useCart();

  return <CartPageSession key={sessionIdentity} />;
}

function CartPageSession() {
  const {
    cartItems,
    cartCount,
    cartTotal,
    updateQuantity,
    removeFromCart,
    clearCart,
    isReady,
    isSyncing,
    syncError,
    retrySync,
  } = useCart();

  const { isLoggedIn } = useAuth();

  const [activeCartAction, setActiveCartAction] = useState<CartAction | null>(null);
  const activeCartActionRef = useRef(false);
  const [actionError, setActionError] = useState("");

  async function runCartAction(
    cartAction: CartAction,
    action: () => Promise<void>
  ) {
    if (activeCartActionRef.current || !isReady || isSyncing || syncError) return;

    activeCartActionRef.current = true;
    setActiveCartAction(cartAction);
    setActionError("");

    try {
      await action();
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      activeCartActionRef.current = false;
      setActiveCartAction(null);
    }
  }

  const isFreeShipping = cartTotal >= 500;
  const isDisabled =
    activeCartAction !== null || !isReady || isSyncing || Boolean(syncError);

  // Do not present an empty cart until guest storage and the active session are ready.
  if (!isReady || isSyncing) {
    return (
      <>
        <main className="flex flex-1 items-center justify-center bg-[#f8f9fa] px-4 py-20">
          <div className="text-center">
            <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-4 border-green-100 border-t-primary" />

            <h1 className="text-xl font-bold text-gray-900">
              {isReady ? "Syncing your cart..." : "Loading your cart..."}
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Please wait while we load your shopping cart.
            </p>
          </div>
        </main>
      </>
    );
  }

  // Show synchronization error and allow retry.
  if (syncError) {
    return (
      <>
        <main className="flex flex-1 items-center justify-center bg-[#f8f9fa] px-4 py-20">
          <div className="w-full max-w-md rounded-2xl border border-red-100 bg-white p-7 text-center shadow-sm">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
              <RefreshCw size={30} />
            </div>

            <h1 className="mb-2 text-xl font-bold text-gray-900">
              Cart Sync Failed
            </h1>

            <p className="mb-5 text-sm leading-6 text-gray-500">
              We couldn&apos;t synchronize your cart with the server. Your saved
              guest cart is still available.
            </p>

            <p className="mb-5 rounded-lg bg-red-50 p-3 text-left text-xs text-red-600">
              {syncError}
            </p>

            <button
              type="button"
              onClick={retrySync}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
            >
              <RefreshCw size={16} />
              Retry Synchronization
            </button>
          </div>
        </main>
      </>
    );
  }

  // Show empty cart only after synchronization has finished.
  if (cartItems.length === 0) {
    return (
      <>
        <main className="flex flex-1 items-center justify-center bg-[#f8f9fa] px-4 py-20">
          <div className="w-full max-w-md text-center">
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-2xl bg-primary text-white">
              <ShoppingBag size={42} />
            </div>

            <h1 className="mb-3 text-2xl font-bold text-gray-900">
              Your Cart is Empty
            </h1>

            <p className="mb-8 text-sm leading-6 text-gray-500">
              Looks like you haven&apos;t added anything to your cart yet. Start
              shopping and find something you&apos;ll love!
            </p>

            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-7 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
            >
              <ArrowLeft size={17} />
              Continue Shopping
            </Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <main className="flex-1 bg-[#f8f9fa] px-4 py-7 md:py-10">
        <div className="mx-auto max-w-307">
        {/* Breadcrumb */}
        <nav className="mb-3 flex items-center gap-2 text-xs text-gray-500">
          <Link href="/" className="transition hover:text-primary">
            Home
          </Link>
          <span>/</span>
          <span className="font-medium text-gray-900">Shopping Cart</span>
        </nav>

        {/* Page Heading */}
        <div className="mb-7">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
              <ShoppingBag size={27} />
            </div>

            <h1 className="text-2xl font-bold text-gray-900 md:text-[28px]">
              Shopping Cart
            </h1>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            You have{" "}
            <span className="font-semibold text-primary">
              {cartCount} items
            </span>{" "}
            in your cart
          </p>
        </div>

        {/* Action Error */}
        {actionError && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
          >
            {actionError}
          </div>
        )}

        {/* Main Layout */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_390px] lg:gap-7">
          {/* Cart Products */}
          <section className="min-w-0 space-y-3">
            {cartItems.map((item) => {
              const { product, quantity } = item;
              const finalPrice =
                product.priceAfterDiscount ?? product.price;
              const isDecreasingQuantity =
                activeCartAction?.type === "quantity" &&
                activeCartAction.productId === product._id &&
                activeCartAction.direction === "decrease";
              const isIncreasingQuantity =
                activeCartAction?.type === "quantity" &&
                activeCartAction.productId === product._id &&
                activeCartAction.direction === "increase";
              const isRemovingItem =
                activeCartAction?.type === "remove" &&
                activeCartAction.productId === product._id;

              return (
                <article
                  key={product._id}
                  className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-x-4 gap-y-3 rounded-2xl border border-gray-100 bg-white p-3.5 shadow-sm sm:grid-cols-[104px_minmax(0,1fr)] sm:p-4 md:grid-cols-[104px_minmax(0,1fr)_90px] md:gap-x-5"
                >
                  {/* Product Image */}
                  <div className="row-span-3 flex flex-col items-center gap-3">
                    <Link
                      href={`/products/${product._id}`}
                      className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-white sm:h-26 sm:w-26"
                    >
                      <Image
                        src={product.imageCover}
                        alt={product.title}
                        width={104}
                        height={104}
                        unoptimized
                        className="h-full w-full object-contain p-2"
                      />
                    </Link>

                    <span className="whitespace-nowrap rounded-full bg-green-500 px-2.5 py-0.5 text-[9px] font-semibold text-white">
                      ✓ In Stock
                    </span>
                  </div>

                  {/* Product Details */}
                  <div className="min-w-0 self-start">
                    <Link
                      href={`/products/${product._id}`}
                      className="line-clamp-2 text-sm font-semibold leading-6 text-gray-900 transition hover:text-primary md:text-base"
                    >
                      {product.title}
                    </Link>

                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-medium text-green-700">
                        {product.category?.name}
                      </span>
                    </div>

                    <p className="mt-2.5 text-base font-bold text-primary">
                      {formatPrice(finalPrice)}
                      <span className="ml-2 text-[10px] font-normal text-gray-400">
                        per unit
                      </span>
                    </p>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center">
                    <div className="inline-flex h-9 items-center gap-1 rounded-xl border border-gray-200 bg-gray-50 p-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          runCartAction(
                            { type: "quantity", productId: product._id, direction: "decrease" },
                            () => updateQuantity(product._id, quantity - 1)
                          )
                        }
                        disabled={quantity <= 1 || isDisabled}
                        aria-label={
                          isDecreasingQuantity
                            ? `Decreasing ${product.title} quantity`
                            : "Decrease quantity"
                        }
                        aria-busy={
                          isDecreasingQuantity
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-gray-500 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {isDecreasingQuantity ? (
                          <LoaderCircle size={14} className="animate-spin" aria-hidden="true" />
                        ) : (
                          <Minus size={14} />
                        )}
                      </button>

                      <span className="min-w-7 text-center text-sm font-bold text-gray-900">
                        {quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          runCartAction(
                            { type: "quantity", productId: product._id, direction: "increase" },
                            () => updateQuantity(product._id, quantity + 1)
                          )
                        }
                        disabled={quantity >= product.quantity || isDisabled}
                        aria-label={
                          isIncreasingQuantity
                            ? `Increasing ${product.title} quantity`
                            : "Increase quantity"
                        }
                        aria-busy={
                          isIncreasingQuantity
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {isIncreasingQuantity ? (
                          <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />
                        ) : (
                          <Plus size={15} />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Item Total and Remove */}
                  <div className="col-start-2 flex items-center justify-between gap-2 md:col-start-3 md:row-span-2 md:flex-col md:items-end md:justify-end">
                    <div className="text-left md:text-right">
                      <p className="text-[11px] text-gray-400">Total</p>

                      <p className="text-lg font-bold leading-6 text-gray-900">
                        {formatPrice(finalPrice * quantity).replace(
                          " EGP",
                          ""
                        )}
                        <span className="text-xs font-normal text-gray-400">
                          {" "}EGP
                        </span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        runCartAction(
                          { type: "remove", productId: product._id },
                          () => removeFromCart(product._id)
                        )
                      }
                      disabled={isDisabled}
                      aria-label={
                        isRemovingItem
                          ? `Removing ${product.title}`
                          : `Remove ${product.title}`
                      }
                      aria-busy={isRemovingItem}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-500 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {isRemovingItem ? (
                        <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />
                      ) : (
                        <Trash2 size={17} />
                      )}
                    </button>
                  </div>
                </article>
              );
            })}

            {/* Cart Actions */}
            <div className="flex items-center justify-between border-t border-gray-200 pt-5">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-sm font-medium text-primary transition hover:text-green-700"
              >
                <ArrowLeft size={15} />
                Continue Shopping
              </Link>

              <button
                type="button"
                onClick={() =>
                  runCartAction({ type: "clear" }, clearCart)
                }
                disabled={isDisabled}
                aria-busy={activeCartAction?.type === "clear"}
                className="inline-flex items-center gap-2 text-xs font-medium text-gray-400 transition hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
              >
                {activeCartAction?.type === "clear" ? (
                  <LoaderCircle size={14} className="animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 size={14} />
                )}
                {activeCartAction?.type === "clear" ? "Clearing cart..." : "Clear all items"}
              </button>
            </div>
          </section>

          {/* Order Summary */}
          <aside className="overflow-hidden rounded-[20px] border border-gray-100 bg-white shadow-sm lg:sticky lg:top-28">
            {isLoggedIn ? (
              <>
                {/* Logged In - Existing Design */}
                <div className="bg-linear-to-r from-green-600 to-green-700 px-5 py-4 text-white">
                  <h2 className="flex items-center gap-2 text-base font-bold">
                    <LockKeyhole size={16} />
                    Order Summary
                  </h2>

                  <p className="mt-1 text-xs text-green-100">
                    {cartCount} items in your cart
                  </p>
                </div>

                <div className="p-5">
                  <div className="mb-5 flex items-center gap-3 rounded-xl bg-linear-to-r from-green-50 to-gray-100 p-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-primary">
                      <Truck size={19} />
                    </div>

                    <div>
                      {isFreeShipping ? (
                        <>
                          <p className="text-sm font-semibold text-green-700">
                            Free Shipping!
                          </p>
                          <p className="mt-0.5 text-xs text-green-600">
                            You qualify for free delivery
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="text-sm font-semibold text-gray-800">
                            Free Shipping
                          </p>
                          <p className="mt-0.5 text-xs text-gray-500">
                            On orders over 500 EGP
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3 border-b border-dashed border-gray-200 pb-4">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="font-medium text-gray-900">
                        {formatPrice(cartTotal)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-gray-600">Shipping</span>
                      <span
                        className={
                          isFreeShipping
                            ? "font-medium text-green-600"
                            : "text-gray-500"
                        }
                      >
                        {isFreeShipping ? "FREE" : "Calculated at checkout"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 py-4">
                    <span className="text-sm font-semibold text-gray-900">
                      Total
                    </span>
                    <span className="text-xl font-bold text-gray-900">
                      {formatPrice(cartTotal)}
                    </span>
                  </div>

                  {/* Promo Code */}
                  <button
                    type="button"
                    disabled
                    title="Promo codes will be available soon"
                    className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 px-4 py-3 text-xs font-medium text-gray-500"
                  >
                    <Tag size={15} />
                    Apply Promo Code
                  </button>

                  <Link
                    href="/checkout"
                    aria-disabled={isDisabled}
                    tabIndex={isDisabled ? -1 : undefined}
                    className={`mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-green-600 to-green-700 px-4 py-4 text-sm font-semibold text-white! shadow-lg shadow-green-100 ${
                      isDisabled
                        ? "pointer-events-none opacity-60"
                        : "transition hover:bg-green-700"
                    }`}
                  >
                    <LockKeyhole size={17} />
                    Secure Checkout
                  </Link>

                  <div className="mt-6 flex items-center justify-center gap-3 text-[10px] text-gray-500 sm:text-xs">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck size={13} className="text-green-500" />
                      Secure Payment
                    </span>

                    <span className="h-4 w-px bg-gray-200" />

                    <span className="flex items-center gap-1.5">
                      <Truck size={13} className="text-blue-500" />
                      Fast Delivery
                    </span>
                  </div>

                  <Link
                    href="/"
                    className="mt-7 block text-center text-sm font-medium text-primary transition hover:text-green-700"
                  >
                    ← Continue Shopping
                  </Link>
                </div>
              </>
            ) : (
              <>
                {/* Guest - Login to Checkout */}
                <div className="flex h-21.25 items-center bg-[#111827] px-6">
                  <h2 className="text-xl font-bold text-white">
                    Order Summary
                  </h2>
                </div>

                <div className="p-5 sm:p-6">
                  {/* Order Details */}
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="font-medium text-[#475569]">
                        Subtotal ({cartCount} items)
                      </span>

                      <span className="font-semibold text-[#111827]">
                        {formatPrice(cartTotal)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="font-medium text-[#475569]">
                        Shipping
                      </span>

                      <span className="text-right text-xs font-medium text-[#16A34A] sm:text-sm">
                        Calculated at checkout
                      </span>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="my-5 border-t border-[#E5E7EB]" />

                  {/* Estimated Total */}
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-bold text-[#334155] sm:text-base">
                      Estimated Total
                    </span>

                    <span className="text-lg font-bold text-[#16A34A] sm:text-xl">
                      {formatPrice(cartTotal)}
                    </span>
                  </div>

                  {/* Login Button */}
                  <Link
                    href="/login?redirect=/cart"
                    className="mt-7 flex min-h-16.25 w-full items-center justify-center gap-3 rounded-[15px] bg-[#16A34A] px-4 py-4 text-sm font-bold text-white shadow-sm transition duration-300 hover:bg-green-700 hover:shadow-md sm:text-base"
                  >
                    <User size={20} />
                    Login to Checkout
                  </Link>

                  {/* Sign Up */}
                  <p className="mt-5 text-center text-xs text-gray-400 sm:text-sm">
                    Don&apos;t have an account?{" "}
                    <Link
                      href="/signup?redirect=/cart"
                      className="font-semibold text-[#16A34A] transition hover:text-green-700 hover:underline"
                    >
                      Sign up
                    </Link>
                  </p>

                  {/* Divider */}
                  <div className="my-6 border-t border-[#E5E7EB]" />

                  {/* Benefits */}
                  <div className="space-y-4">
                    {[
                      "Your cart items will be saved",
                      "Track your orders easily",
                      "Access exclusive member deals",
                    ].map((benefit) => (
                      <div
                        key={benefit}
                        className="flex items-center gap-2.5 text-xs text-[#64748B] sm:text-sm"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-green-50 text-xs font-bold text-[#16A34A]">
                          ✓
                        </span>

                        {benefit}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </aside>
        </div>
        </div>
      </main>
    </>
  );
}

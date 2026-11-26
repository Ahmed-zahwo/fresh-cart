"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  LoaderCircle,
  LogIn,
  RefreshCw,
  ShieldCheck,
  Truck,
} from "lucide-react";

import CheckoutForm from "@/components/checkout/CheckoutForm";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { getAddresses } from "@/services/address.service";
import type { Address } from "@/types/address";
import type { CheckoutOrderSnapshot } from "@/types/order";

const AUTH_REDIRECT = "/login?redirect=/checkout";

type ReconcileStatus = "idle" | "checking" | "warning";

function formatPrice(price: number) {
  return `${price.toLocaleString("en-EG", {
    maximumFractionDigits: 0,
  })} EGP`;
}

function PageShell({ children }: { children: ReactNode }) {
  return (
    <>
      <main className="flex-1 bg-linear-to-b from-[#f9fafb] via-white to-white">
        <div className="mx-auto w-full max-w-384 px-4 pt-9 pb-6 md:py-8">
          {children}
        </div>
      </main>
    </>
  );
}

function LoadingState({ title, message }: { title: string; message: string }) {
  return (
    <PageShell>
      <div className="flex min-h-[55vh] items-center justify-center">
        <div className="text-center">
          <LoaderCircle
            size={42}
            className="mx-auto animate-spin text-primary"
            aria-hidden="true"
          />

          <h1 className="mt-5 text-xl font-bold text-gray-900">{title}</h1>

          <p className="mt-2 text-sm text-gray-500">{message}</p>
        </div>
      </div>
    </PageShell>
  );
}

export default function CheckoutPage() {
  const router = useRouter();

  const { token, user, isLoggedIn, isAuthReady } = useAuth();
  const accountKey =
    user?._id ?? user?.email ?? (token ? token.slice(0, 16) : "");
  const sessionKey = JSON.stringify([accountKey, token]);

  const [addressResult, setAddressResult] = useState<{
    sessionKey: string;
    addresses: Address[];
  } | null>(null);
  const [addressError, setAddressError] = useState<{
    sessionKey: string;
    message: string;
  } | null>(null);
  const [addressVersion, setAddressVersion] = useState(0);

  useEffect(() => {
    if (!isAuthReady) return;

    if (!isLoggedIn || !token) {
      router.replace(AUTH_REDIRECT);
    }
  }, [isAuthReady, isLoggedIn, token, router]);

  useEffect(() => {
    if (!isAuthReady || !isLoggedIn || !token) return;

    let cancelled = false;

    void getAddresses(token)
      .then(({ data }) => {
        if (cancelled) return;

        setAddressResult({ sessionKey, addresses: data });
        setAddressError(null);
      })
      .catch((error: unknown) => {
        if (cancelled) return;

        setAddressResult(null);
        setAddressError({
          sessionKey,
          message:
            error instanceof Error
              ? error.message
              : "Unable to load your saved addresses. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthReady, isLoggedIn, token, sessionKey, addressVersion]);

  function retrySavedAddresses() {
    setAddressError(null);
    setAddressVersion((version) => version + 1);
  }

  const savedAddresses =
    addressResult?.sessionKey === sessionKey ? addressResult.addresses : [];
  const savedAddressesError =
    addressError?.sessionKey === sessionKey ? addressError.message : "";
  const isSavedAddressesLoading =
    isAuthReady &&
    isLoggedIn &&
    Boolean(token) &&
    !savedAddressesError &&
    addressResult?.sessionKey !== sessionKey;
  const hasSavedAddressesLoaded = addressResult?.sessionKey === sessionKey;

  if (!isAuthReady) {
    return (
      <LoadingState
        title="Preparing your checkout..."
        message="Please wait while we load your session."
      />
    );
  }

  if (!isLoggedIn || !token) {
    return (
      <PageShell>
        <div className="mx-auto mt-8 w-full max-w-md rounded-2xl border border-gray-100 bg-white p-7 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-primary">
            <LogIn size={30} aria-hidden="true" />
          </div>

          <h1 className="mt-5 text-xl font-bold text-gray-900">
            Sign in required
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Redirecting you to sign in before checkout...
          </p>

          <Link
            href={AUTH_REDIRECT}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
          >
            <LogIn size={16} aria-hidden="true" />
            Go to Sign In
          </Link>
        </div>
      </PageShell>
    );
  }

  return (
    <CheckoutSession
      key={sessionKey}
      token={token}
      savedAddresses={savedAddresses}
      hasSavedAddressesLoaded={hasSavedAddressesLoaded}
      isSavedAddressesLoading={isSavedAddressesLoading}
      savedAddressesError={savedAddressesError}
      onRetrySavedAddresses={retrySavedAddresses}
    />
  );
}

type CheckoutSessionProps = {
  token: string;
  savedAddresses: Address[];
  hasSavedAddressesLoaded: boolean;
  isSavedAddressesLoading: boolean;
  savedAddressesError: string;
  onRetrySavedAddresses: () => void;
};

function CheckoutSession({
  token,
  savedAddresses,
  hasSavedAddressesLoaded,
  isSavedAddressesLoading,
  savedAddressesError,
  onRetrySavedAddresses,
}: CheckoutSessionProps) {
  const router = useRouter();
  const {
    cartItems,
    cartCount,
    cartTotal,
    isSyncing,
    syncError,
    retrySync,
    refreshCart,
    clearCart,
  } = useCart();

  const [cartProbeReady, setCartProbeReady] = useState(false);
  const [cartId, setCartId] = useState<string | null>(null);
  const [isResolvingCart, setIsResolvingCart] = useState(false);
  const [resolveError, setResolveError] = useState("");
  const [resolveVersion, setResolveVersion] = useState(0);
  const [orderSnapshot, setOrderSnapshot] =
    useState<CheckoutOrderSnapshot | null>(null);
  const [reconcileStatus, setReconcileStatus] =
    useState<ReconcileStatus>("idle");
  const [reconcileWarning, setReconcileWarning] = useState("");

  const refreshCartRef = useRef(refreshCart);
  const isResolvingRef = useRef(false);
  const hasReconciledRef = useRef(false);
  const isMountedRef = useRef(true);

  useLayoutEffect(() => {
    refreshCartRef.current = refreshCart;
  }, [refreshCart]);

  useLayoutEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    // Let CartProvider start its synchronization before probing the server.
    const timer = setTimeout(() => setCartProbeReady(true), 100);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (
      !cartProbeReady ||
      isSyncing ||
      syncError ||
      cartId ||
      orderSnapshot
    ) {
      return;
    }

    if (isResolvingRef.current) return;

    let cancelled = false;

    isResolvingRef.current = true;
    setIsResolvingCart(true);
    setResolveError("");

    void refreshCartRef
      .current()
      .then(({ items, cartId: latestCartId }) => {
        if (cancelled) return;

        if (!latestCartId || items.length === 0) {
          router.replace("/cart");
          return;
        }

        setCartId(latestCartId);
      })
      .catch((error) => {
        if (cancelled) return;

        setResolveError(
          error instanceof Error
            ? error.message
            : "Unable to load your cart. Please try again.",
        );
      })
      .finally(() => {
        if (cancelled) return;

        isResolvingRef.current = false;
        setIsResolvingCart(false);
      });

    return () => {
      cancelled = true;
      isResolvingRef.current = false;
    };
  }, [
    token,
    cartProbeReady,
    isSyncing,
    syncError,
    cartId,
    orderSnapshot,
    resolveVersion,
    router,
  ]);

  function retryResolve() {
    setResolveError("");
    setIsResolvingCart(false);
    isResolvingRef.current = false;
    setResolveVersion((version) => version + 1);
  }

  function handleOrderSuccess(snapshot: CheckoutOrderSnapshot) {
    if (!isMountedRef.current) return;
    if (hasReconciledRef.current) return;

    hasReconciledRef.current = true;
    setOrderSnapshot(snapshot);
    setReconcileStatus("checking");
    setReconcileWarning("");

    void refreshCartRef
      .current()
      .then(async ({ items }) => {
        if (items.length === 0) {
          if (isMountedRef.current) {
            setReconcileStatus("idle");
          }

          return;
        }

        // The order endpoint left products behind: one conditional clear only.
        try {
          await clearCart();

          if (isMountedRef.current) {
            setReconcileStatus("idle");
          }
        } catch {
          if (isMountedRef.current) {
            setReconcileStatus("warning");
            setReconcileWarning(
              "Your order was placed, but your cart could not be cleared. Please review your cart.",
            );
          }
        }
      })
      .catch(() => {
        if (!isMountedRef.current) return;

        setReconcileStatus("warning");
        setReconcileWarning(
          "Your order was placed, but we could not confirm that your cart was updated. Please review your cart.",
        );
      });
  }

  if (orderSnapshot) {
    const isFreeShipping = orderSnapshot.total >= 500;

    return (
      <PageShell>
        <div className="mx-auto mt-2 w-full max-w-3xl rounded-2xl border border-green-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-primary">
              <CheckCircle2 size={34} aria-hidden="true" />
            </div>

            <h1 className="mt-5 text-2xl font-bold text-gray-900 sm:text-3xl">
              Order placed successfully
            </h1>

            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-gray-500">
              Your Cash on Delivery order has been submitted. We will use the
              phone number you provided if we need to confirm delivery.
            </p>

            <div aria-live="polite" className="mt-4">
              {reconcileStatus === "checking" && (
                <p className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700">
                  <LoaderCircle
                    size={14}
                    className="animate-spin"
                    aria-hidden="true"
                  />
                  Updating your cart...
                </p>
              )}

              {reconcileStatus === "warning" && reconcileWarning && (
                <div
                  role="alert"
                  className="mx-auto flex max-w-xl items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-left text-sm text-amber-700"
                >
                  <AlertTriangle
                    size={17}
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                  />

                  <span>{reconcileWarning}</span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-7 rounded-xl border border-gray-100 bg-[#f8fafc] p-4">
            <div className="flex items-center justify-between gap-3 border-b border-dashed border-gray-200 pb-3">
              <h2 className="text-sm font-bold text-gray-900">
                Order Summary
              </h2>

              <span className="text-xs text-gray-500">
                {orderSnapshot.count}{" "}
                {orderSnapshot.count === 1 ? "item" : "items"}
              </span>
            </div>

            <div className="mt-3 space-y-2.5">
              {orderSnapshot.items.map((item) => {
                const unitPrice =
                  item.product.priceAfterDiscount ?? item.product.price;

                return (
                  <div
                    key={item.product._id}
                    className="flex items-center gap-3"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-100 bg-white">
                      <Image
                        src={item.product.imageCover}
                        alt={item.product.title}
                        width={44}
                        height={44}
                        unoptimized
                        className="h-full w-full object-contain p-1"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold leading-tight text-gray-900">
                        {item.product.title}
                      </p>

                      <p className="mt-0.5 text-[11px] text-gray-500">
                        {item.quantity} &times; {formatPrice(unitPrice)}
                      </p>
                    </div>

                    <p className="shrink-0 text-sm font-bold text-gray-900">
                      {formatPrice(unitPrice * item.quantity)}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 space-y-2.5 border-t border-dashed border-gray-200 pt-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-gray-600">Subtotal</span>

                <span className="font-medium text-gray-900">
                  {formatPrice(orderSnapshot.total)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 text-gray-600">
                  <Truck size={15} aria-hidden="true" />
                  Shipping
                </span>

                {isFreeShipping ? (
                  <span className="font-semibold text-primary">FREE</span>
                ) : (
                  <span className="text-xs text-gray-500">
                    Shipping calculated by store
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-dashed border-gray-200 pt-3">
                <span className="font-semibold text-gray-900">Total</span>

                <span className="text-lg font-bold text-primary">
                  {formatPrice(orderSnapshot.total)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-700 sm:w-auto"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Continue Shopping
            </Link>

            <Link
              href="/cart"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition hover:border-primary hover:text-primary sm:w-auto"
            >
              View Cart
            </Link>
          </div>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-xs text-gray-400">
            <ShieldCheck size={13} aria-hidden="true" />
            Cash on Delivery
          </p>
        </div>
      </PageShell>
    );
  }

  if (isSyncing) {
    return (
      <LoadingState
        title="Syncing your cart..."
        message="Please wait while we prepare your checkout."
      />
    );
  }

  if (syncError) {
    return (
      <PageShell>
        <div className="mx-auto mt-8 w-full max-w-md rounded-2xl border border-red-100 bg-white p-7 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
            <RefreshCw size={30} aria-hidden="true" />
          </div>

          <h1 className="mt-5 text-xl font-bold text-gray-900">
            Cart Sync Failed
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            We couldn&apos;t synchronize your cart with the server. Checkout is
            unavailable until synchronization succeeds.
          </p>

          <p className="mt-4 rounded-lg bg-red-50 p-3 text-left text-xs text-red-600">
            {syncError}
          </p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={retrySync}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
            >
              <RefreshCw size={16} aria-hidden="true" />
              Retry Synchronization
            </button>

            <Link
              href="/cart"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:border-primary hover:text-primary"
            >
              Back to Cart
            </Link>
          </div>
        </div>
      </PageShell>
    );
  }

  if (resolveError) {
    return (
      <PageShell>
        <div className="mx-auto mt-8 w-full max-w-md rounded-2xl border border-red-100 bg-white p-7 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
            <AlertTriangle size={30} aria-hidden="true" />
          </div>

          <h1 className="mt-5 text-xl font-bold text-gray-900">
            Unable to Load Checkout
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            We couldn&apos;t load your server cart. No order has been placed.
          </p>

          <p className="mt-4 rounded-lg bg-red-50 p-3 text-left text-xs text-red-600">
            {resolveError}
          </p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={retryResolve}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
            >
              <RefreshCw size={16} aria-hidden="true" />
              Try Again
            </button>

            <Link
              href="/cart"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:border-primary hover:text-primary"
            >
              Back to Cart
            </Link>
          </div>
        </div>
      </PageShell>
    );
  }

  if (isResolvingCart || !cartId) {
    return (
      <LoadingState
        title="Preparing your checkout..."
        message="Please wait while we confirm your cart."
      />
    );
  }

  if (cartItems.length === 0) {
    return (
      <LoadingState
        title="Your cart is empty"
        message="Returning you to the cart..."
      />
    );
  }

  return (
    <PageShell>
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs text-gray-500"
      >
        <Link href="/" className="transition hover:text-primary">
          Home
        </Link>

        <span aria-hidden="true">/</span>

        <Link href="/cart" className="transition hover:text-primary">
          Cart
        </Link>

        <span aria-hidden="true">/</span>

        <span className="font-medium text-gray-900">Checkout</span>
      </nav>

      <header className="mt-6 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
            <ClipboardList size={27} aria-hidden="true" />
          </div>

          <div>
            <h1 className="text-[28px] font-bold leading-tight text-[#111827] md:text-[32px]">
              Complete Your Order
            </h1>

            <p className="mt-1.5 text-sm leading-6 text-gray-500">
              Review your items and complete your purchase
            </p>
          </div>
        </div>

        <Link
          href="/cart"
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary transition hover:text-green-700 md:mt-1.5"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Cart
        </Link>
      </header>

      <CheckoutForm
        key={token}
        token={token}
        cartId={cartId}
        cartItems={cartItems}
        cartCount={cartCount}
        cartTotal={cartTotal}
        savedAddresses={savedAddresses}
        hasSavedAddressesLoaded={hasSavedAddressesLoaded}
        isSavedAddressesLoading={isSavedAddressesLoading}
        savedAddressesError={savedAddressesError}
        onRetrySavedAddresses={onRetrySavedAddresses}
        onSuccess={handleOrderSuccess}
      />
    </PageShell>
  );
}

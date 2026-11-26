"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  LoaderCircle,
  LogIn,
  Package,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";

import OrderCard from "@/components/orders/OrderCard";
import { useAuth } from "@/context/AuthContext";
import { getUserOrders } from "@/services/order.service";
import type { UserOrder } from "@/types/order";
import { getUserIdFromToken } from "@/utils/jwt";

const AUTH_REDIRECT = "/login?redirect=/orders";

function PageShell({ children }: { children: ReactNode }) {
  return (
    <main className="flex-1 bg-white pb-10 pt-5 sm:pt-6">
      <div className="mx-auto w-full max-w-384 px-4">{children}</div>
    </main>
  );
}

function LoadingState({ message }: { message: string }) {
  return (
    <PageShell>
      <div className="flex min-h-[55vh] items-center justify-center">
        <div className="text-center" role="status">
          <LoaderCircle
            size={42}
            className="mx-auto animate-spin text-primary"
            aria-hidden="true"
          />

          <h1 className="mt-5 text-xl font-bold text-gray-900">My Orders</h1>

          <p className="mt-2 text-sm text-gray-500">{message}</p>
        </div>
      </div>
    </PageShell>
  );
}

function OrdersHeader({ subtitle }: { subtitle: string }) {
  return (
    <>
      <nav
        aria-label="Breadcrumb"
        className="mb-3 flex flex-wrap items-center gap-2 text-[13px] text-gray-500"
      >
        <Link href="/" className="transition hover:text-primary">
          Home
        </Link>

        <span className="text-gray-300" aria-hidden="true">
          /
        </span>

        <span className="font-medium text-[#1f2937]">My Orders</span>
      </nav>

      <header className="mb-5 flex flex-col gap-4 sm:mb-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#1fb573] text-white shadow-[0_10px_25px_-10px_rgba(31,181,115,0.75)]">
            <Package size={28} strokeWidth={2.1} aria-hidden="true" />
          </div>

          <div>
            <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-[#0f172a] sm:text-[32px] lg:text-[36px]">
              My Orders
            </h1>

            <p className="mt-1 text-sm leading-5 text-gray-500">{subtitle}</p>
          </div>
        </div>

        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-1.5 self-start text-sm font-semibold text-primary transition hover:text-emerald-700 sm:mt-3"
        >
          <ShoppingBag size={15} aria-hidden="true" />
          Continue Shopping
        </Link>
      </header>
    </>
  );
}

export default function OrdersPage() {
  const router = useRouter();
  const { token, user, isLoggedIn, isAuthReady } = useAuth();

  const userId = useMemo(() => getUserIdFromToken(token), [token]);
  const accountKey =
    user?._id ?? user?.email ?? (token ? token.slice(0, 16) : "");
  const sessionKey = JSON.stringify([accountKey, token]);

  useEffect(() => {
    if (!isAuthReady) return;

    if (!isLoggedIn || !token) {
      router.replace(AUTH_REDIRECT);
    }
  }, [isAuthReady, isLoggedIn, token, router]);

  if (!isAuthReady) {
    return <LoadingState message="Please wait while we load your session." />;
  }

  if (!isLoggedIn || !token) {
    return <LoadingState message="Please wait while we load your session." />;
  }

  if (!userId) {
    return (
      <PageShell>
        <div className="mx-auto mt-6 w-full max-w-md rounded-[22px] border border-amber-100 bg-white p-7 text-center shadow-[0_8px_30px_-20px_rgba(16,24,40,0.25)] sm:mt-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <AlertTriangle size={30} aria-hidden="true" />
          </div>

          <h1 className="mt-5 text-xl font-bold text-gray-900">
            Unable to read your session
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            We could not find a valid user ID in your current session. Please
            sign in again to view your orders.
          </p>

          <Link
            href={AUTH_REDIRECT}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
          >
            <LogIn size={16} aria-hidden="true" />
            Sign In Again
          </Link>
        </div>
      </PageShell>
    );
  }

  return <OrdersSession key={sessionKey} token={token} userId={userId} />;
}

function OrdersSession({
  token,
  userId,
}: {
  token: string;
  userId: string;
}) {
  const [orders, setOrders] = useState<UserOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryVersion, setRetryVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;

    void getUserOrders({ token, userId })
      .then((data) => {
        if (cancelled) return;

        setOrders(data);
        setIsLoading(false);
      })
      .catch((requestError) => {
        if (cancelled) return;

        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load your orders. Please try again."
        );
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, userId, retryVersion]);

  function retryOrders() {
    setError("");
    setIsLoading(true);
    setRetryVersion((version) => version + 1);
  }

  if (isLoading) {
    return <LoadingState message="Please wait while we retrieve your orders." />;
  }

  if (error) {
    return (
      <PageShell>
        <OrdersHeader subtitle="We could not load your order history." />

        <div className="mx-auto w-full max-w-md rounded-[22px] border border-red-100 bg-white p-7 text-center shadow-[0_8px_30px_-20px_rgba(16,24,40,0.25)]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
            <AlertTriangle size={30} aria-hidden="true" />
          </div>

          <h2 className="mt-5 text-xl font-bold text-gray-900">
            Unable to Load Orders
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            We could not retrieve your orders. Please check your connection and
            try again.
          </p>

          <p
            role="alert"
            className="mt-4 rounded-lg bg-red-50 p-3 text-left text-xs text-red-600"
          >
            {error}
          </p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={retryOrders}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
            >
              <RefreshCw size={16} aria-hidden="true" />
              Try Again
            </button>

            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:border-primary hover:text-primary"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </PageShell>
    );
  }

  if (orders.length === 0) {
    return (
      <PageShell>
        <OrdersHeader subtitle="Your order history will appear here." />

        <div className="mx-auto w-full max-w-md rounded-[22px] border border-gray-200/80 bg-white p-7 text-center shadow-[0_8px_30px_-20px_rgba(16,24,40,0.25)]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-primary">
            <ShoppingBag size={30} aria-hidden="true" />
          </div>

          <h2 className="mt-5 text-xl font-bold text-gray-900">
            No orders yet
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            You have not placed any orders yet. Start shopping to see your
            orders here.
          </p>

          <Link
            href="/"
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Start Shopping
          </Link>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <OrdersHeader
        subtitle={`Track and manage your ${orders.length} ${
          orders.length === 1 ? "order" : "orders"
        }`}
      />

      <div className="space-y-4 lg:space-y-5">
        {orders.map((order, index) => (
          <OrderCard
            key={order._id}
            order={order}
            defaultOpen={index === 0}
          />
        ))}
      </div>
    </PageShell>
  );
}

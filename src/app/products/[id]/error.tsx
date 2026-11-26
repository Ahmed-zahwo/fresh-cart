"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function ProductDetailsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const retryGuardRef = useRef(false);

  useEffect(() => {
    if (!isPending) {
      retryGuardRef.current = false;
    }
  }, [isPending]);

  function handleRetry() {
    if (retryGuardRef.current) return;

    retryGuardRef.current = true;
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <main className="flex w-full flex-1 items-center justify-center px-4 py-16 sm:px-8">
      <div className="w-full max-w-md rounded-[22px] border border-red-100 bg-white p-7 text-center shadow-[0_8px_30px_-20px_rgba(16,24,40,0.25)]">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
          <AlertTriangle size={30} aria-hidden="true" />
        </div>

        <h1 className="mt-5 text-xl font-bold text-gray-900">
          Unable to Load This Product
        </h1>

        <p className="mt-2 text-sm leading-6 text-gray-500">
          Something went wrong while loading the product details. Please check
          your connection and try again.
        </p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={handleRetry}
            disabled={isPending}
            aria-busy={isPending}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            <RefreshCw size={16} aria-hidden="true" />
            <span aria-live="polite" aria-atomic="true">
              {isPending ? "Retrying..." : "Try Again"}
            </span>
          </button>

          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:border-primary hover:text-primary"
          >
            Back to Products
          </Link>
        </div>
      </div>
    </main>
  );
}

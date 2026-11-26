"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  MapPin,
  Phone,
  Plus,
  RefreshCw,
  Trash2,
  User,
} from "lucide-react";

import AddAddressModal from "@/components/profile/AddAddressModal";
import AddressEmptyState from "@/components/profile/AddressEmptyState";
import AccountNav from "@/components/profile/AccountNav";
import DeleteAddressModal from "@/components/profile/DeleteAddressModal";
import { useAuth } from "@/context/AuthContext";
import { getAddresses } from "@/services/address.service";
import type { Address } from "@/types/address";

const AUTH_REDIRECT = `/login?redirect=${encodeURIComponent("/profile/addresses")}`;

function AccountHero() {
  return (
    <section className="bg-gradient-to-r from-[#0aa63e] via-[#25b95a] to-[#8fe3a0]">
      <div className="mx-auto w-full max-w-[1140px] px-4 py-8 sm:py-9 lg:py-10">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-[13px] text-white/80"
        >
          <Link href="/" className="transition hover:text-white">
            Home
          </Link>

          <span className="text-white/60" aria-hidden="true">
            /
          </span>

          <span className="font-medium text-white">My Account</span>
        </nav>

        <div className="mt-5 flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-white sm:h-16 sm:w-16 lg:h-[72px] lg:w-[72px]">
            <User
              size={30}
              strokeWidth={1.8}
              aria-hidden="true"
              className="sm:h-8 sm:w-8"
            />
          </div>

          <div>
            <h1 className="text-[26px] font-bold leading-tight text-white sm:text-[30px] lg:text-[32px]">
              My Account
            </h1>

            <p className="mt-1 text-sm text-white/85 sm:text-[15px]">
              Manage your addresses and account settings
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function LoadingCard({ message }: { message: string }) {
  return (
    <section className="flex flex-col items-center justify-center rounded-2xl border border-[#e6e9ee] bg-white px-4 py-16 shadow-sm">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-100 border-t-primary" />

      <p className="mt-4 text-sm font-medium text-gray-600" role="status">
        {message}
      </p>
    </section>
  );
}

function AddressListError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <section className="rounded-2xl border border-red-100 bg-white px-5 py-12 text-center shadow-sm">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
        <AlertTriangle size={26} aria-hidden="true" />
      </div>

      <h3 className="mt-5 text-lg font-bold text-[#0f172a] sm:text-xl">
        Unable to Load Your Addresses
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
        We could not retrieve your saved addresses. Please check your connection
        and try again.
      </p>

      <p
        role="alert"
        className="mx-auto mt-4 max-w-md rounded-lg bg-red-50 p-3 text-left text-xs text-red-600"
      >
        {message}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-white shadow-[0_10px_22px_-10px_rgba(22,163,74,0.65)] transition hover:bg-green-700"
      >
        <RefreshCw size={16} aria-hidden="true" />
        Try Again
      </button>
    </section>
  );
}

function AddressCard({
  address,
  onDelete,
}: {
  address: Address;
  onDelete: (address: Address) => void;
}) {
  return (
    <article className="relative overflow-hidden rounded-2xl border border-[#e6e9ee] bg-white p-5 shadow-sm">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary/70 via-green-400/50 to-transparent"
      />

      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-primary">
            <MapPin size={21} aria-hidden="true" />
          </div>

          <div className="min-w-0">
            <h3 className="break-words text-[15px] font-bold leading-5 text-[#0f172a]">
              {address.name}
            </h3>

            <span className="mt-1.5 inline-flex max-w-full break-words rounded-md bg-green-50 px-2.5 py-0.5 text-[11px] font-semibold text-green-700">
              {address.city}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onDelete(address)}
          aria-label={`Delete address ${address.name}`}
          aria-haspopup="dialog"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-500 transition hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-200"
        >
          <Trash2 size={16} aria-hidden="true" />
        </button>
      </div>

      <p className="mt-4 break-words text-sm leading-6 text-gray-600">
        {address.details}
      </p>

      <div className="mt-4 flex items-center gap-2 border-t border-[#eef1f4] pt-3.5 text-sm text-gray-500">
        <Phone size={15} className="shrink-0 text-gray-400" aria-hidden="true" />
        <span className="break-all font-medium text-[#374151]">
          {address.phone}
        </span>
      </div>
    </article>
  );
}

type AddressResult = {
  sessionKey: string;
  addresses: Address[];
};

type AddressError = {
  sessionKey: string;
  message: string;
};

type DeleteTarget = {
  sessionKey: string;
  token: string;
  address: Address;
};

type DeleteNotice = {
  sessionKey: string;
  message: string;
};

export default function ProfileAddressesPage() {
  const router = useRouter();
  const { token, user, isLoggedIn, isAuthReady } = useAuth();
  const accountKey =
    user?._id ?? user?.email ?? (token ? token.slice(0, 16) : "");
  const sessionKey = JSON.stringify([accountKey, token]);
  const currentSessionKeyRef = useRef(sessionKey);
  const addressRequestGenerationRef = useRef(0);
  const [isAddAddressOpen, setIsAddAddressOpen] = useState(false);
  const [addressResult, setAddressResult] = useState<AddressResult | null>(null);
  const [addressError, setAddressError] = useState<AddressError | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [deleteNotice, setDeleteNotice] = useState<DeleteNotice | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);

  useLayoutEffect(() => {
    if (currentSessionKeyRef.current !== sessionKey) {
      addressRequestGenerationRef.current += 1;
    }

    currentSessionKeyRef.current = sessionKey;
  }, [sessionKey]);

  useEffect(() => {
    if (!isAuthReady || isLoggedIn) return;

    router.replace(AUTH_REDIRECT);
  }, [isAuthReady, isLoggedIn, router]);

  useEffect(() => {
    if (!isAuthReady || !isLoggedIn || !token) return;

    let cancelled = false;
    const requestGeneration = ++addressRequestGenerationRef.current;
    const ownsRequest = () =>
      !cancelled &&
      currentSessionKeyRef.current === sessionKey &&
      addressRequestGenerationRef.current === requestGeneration;

    void getAddresses(token)
      .then(({ data }) => {
        if (!ownsRequest()) return;

        setAddressResult((current) =>
          ownsRequest()
            ? { sessionKey, addresses: data }
            : current,
        );
        setAddressError((current) =>
          ownsRequest() && current?.sessionKey === sessionKey ? null : current,
        );
      })
      .catch((error: unknown) => {
        if (!ownsRequest()) return;

        setAddressResult((current) =>
          ownsRequest() &&
          current?.sessionKey === sessionKey
            ? null
            : current,
        );
        setAddressError((current) => {
          if (!ownsRequest()) return current;

          return {
            sessionKey,
            message:
              error instanceof Error
                ? error.message
                : "Unable to load your saved addresses. Please try again.",
          };
        });
      });

    return () => {
      cancelled = true;
      if (addressRequestGenerationRef.current === requestGeneration) {
        addressRequestGenerationRef.current += 1;
      }
    };
  }, [isAuthReady, isLoggedIn, token, sessionKey, refreshVersion]);

  const currentResult =
    addressResult?.sessionKey === sessionKey ? addressResult : null;
  const currentError =
    addressError?.sessionKey === sessionKey ? addressError.message : "";
  const currentDeleteTarget =
    deleteTarget?.sessionKey === sessionKey ? deleteTarget : null;
  const currentDeleteNotice =
    deleteNotice?.sessionKey === sessionKey ? deleteNotice.message : "";
  const isAddressesLoading = !currentResult && !currentError;

  function retryAddresses() {
    if (currentSessionKeyRef.current !== sessionKey) return;

    setAddressError((current) =>
      current?.sessionKey === sessionKey ? null : current,
    );
    setRefreshVersion((version) => version + 1);
  }

  function handleAddressSaved(savedSessionKey: string) {
    if (currentSessionKeyRef.current !== savedSessionKey) return;

    addressRequestGenerationRef.current += 1;
    setIsAddAddressOpen(false);
    setDeleteNotice((current) =>
      current?.sessionKey === savedSessionKey ? null : current,
    );
    setAddressError((current) =>
      current?.sessionKey === savedSessionKey ? null : current,
    );
    setAddressResult((current) =>
      current?.sessionKey === savedSessionKey ? null : current,
    );
    setRefreshVersion((version) => version + 1);
  }

  function handleDeleteRequest(address: Address) {
    if (!token || currentSessionKeyRef.current !== sessionKey) return;

    setDeleteNotice((current) =>
      current?.sessionKey === sessionKey ? null : current,
    );
    setDeleteTarget({ sessionKey, token, address });
  }

  function handleAddressDeleted(
    address: Address,
    deletedToken: string,
    deletedSessionKey: string,
  ) {
    if (
      deletedToken !== token ||
      currentSessionKeyRef.current !== deletedSessionKey
    ) {
      return;
    }

    addressRequestGenerationRef.current += 1;
    setDeleteTarget((current) =>
      current?.sessionKey === deletedSessionKey ? null : current,
    );
    setDeleteNotice({
      sessionKey: deletedSessionKey,
      message: `“${address.name}” was deleted from your saved addresses.`,
    });
    setAddressError((current) =>
      current?.sessionKey === deletedSessionKey ? null : current,
    );
    setAddressResult((current) =>
      current?.sessionKey === deletedSessionKey ? null : current,
    );
    setRefreshVersion((version) => version + 1);
  }

  if (!isAuthReady || !isLoggedIn || !token) {
    return (
      <main className="flex-1 bg-[#f8f9fa]">
        <AccountHero />

        <div className="mx-auto w-full max-w-[1140px] px-4 py-8 lg:py-10">
          <LoadingCard message="Please wait while we check your session." />
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-[#f8f9fa]">
      <AccountHero />

      <div className="mx-auto w-full max-w-[1140px] px-4 py-8 lg:py-10">
        <div className="grid gap-6 md:grid-cols-[200px_minmax(0,1fr)] lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)]">
          <AccountNav active="addresses" />

          <div className="min-w-0">
            <header className="flex items-start justify-between gap-3 sm:gap-4">
              <div className="min-w-0">
                <h2 className="text-xl font-bold text-[#0f172a]">
                  My Addresses
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Manage your saved delivery addresses
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsAddAddressOpen(true)}
                aria-haspopup="dialog"
                className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-white shadow-[0_10px_22px_-10px_rgba(22,163,74,0.65)] transition hover:bg-green-700 sm:gap-2 sm:px-5"
              >
                <Plus size={16} aria-hidden="true" />
                <span className="text-xs font-semibold leading-tight sm:text-sm">
                  Add Address
                </span>
              </button>
            </header>

            <div className="mt-5 space-y-4">
              {currentDeleteNotice && (
                <p
                  role="status"
                  className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700"
                >
                  {currentDeleteNotice}
                </p>
              )}

              {isAddressesLoading ? (
                <LoadingCard message="Loading your saved addresses..." />
              ) : currentError ? (
                <AddressListError
                  message={currentError}
                  onRetry={retryAddresses}
                />
              ) : currentResult && currentResult.addresses.length === 0 ? (
                <AddressEmptyState
                  onAddAddress={() => setIsAddAddressOpen(true)}
                />
              ) : currentResult ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:gap-5">
                  {currentResult.addresses.map((address) => (
                    <AddressCard
                      key={address._id}
                      address={address}
                      onDelete={handleDeleteRequest}
                    />
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <AddAddressModal
        key={sessionKey}
        isOpen={isAddAddressOpen}
        onClose={() => {
          if (currentSessionKeyRef.current === sessionKey) {
            setIsAddAddressOpen(false);
          }
        }}
        token={token}
        sessionKey={sessionKey}
        onSaved={handleAddressSaved}
      />

      {currentDeleteTarget && (
        <DeleteAddressModal
          address={currentDeleteTarget.address}
          token={currentDeleteTarget.token}
          onClose={() => {
            setDeleteTarget((current) =>
              current?.sessionKey === sessionKey ? null : current,
            );
          }}
          onDeleted={(address, deletedToken) =>
            handleAddressDeleted(address, deletedToken, sessionKey)
          }
        />
      )}
    </main>
  );
}

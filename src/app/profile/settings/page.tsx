
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, RefreshCw, User } from "lucide-react";

import AccountNav from "@/components/profile/AccountNav";
import ChangePasswordCard from "@/components/profile/ChangePasswordCard";
import ProfileDetailsCard from "@/components/profile/ProfileDetailsCard";
import { useAuth } from "@/context/AuthContext";
import { getMe } from "@/services/user.service";
import type { AuthUser } from "@/types/auth";
import type { ProfileDetailsFormValues } from "@/schemas/profile.schema";
import type { ProfileUser } from "@/types/user";

const AUTH_REDIRECT = `/login?redirect=${encodeURIComponent("/profile/settings")}`;

function AccountHero() {
  return (
    <section className="bg-linear-to-r from-[#0aa63e] via-[#25b95a] to-[#8fe3a0]">
      <div className="mx-auto w-full max-w-285 px-4 py-8 sm:py-9 lg:py-10">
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
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-white sm:h-16 sm:w-16 lg:h-18 lg:w-18">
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

export default function ProfileSettingsPage() {
  const router = useRouter();
  const { user, token, isLoggedIn, isAuthReady, setSession } = useAuth();
  const accountKey =
    user?._id ?? user?.email ?? (token ? token.slice(0, 16) : "");
  const sessionKey = JSON.stringify([accountKey, token]);

  useEffect(() => {
    if (!isAuthReady || isLoggedIn) return;

    router.replace(AUTH_REDIRECT);
  }, [isAuthReady, isLoggedIn, router]);

  if (!isAuthReady || !isLoggedIn) {
    return (
      <main className="flex-1 bg-[#f8f9fa]">
        <AccountHero />

        <div className="mx-auto w-full max-w-285 px-4 py-8 lg:py-10">
          <LoadingCard message="Please wait while we check your session." />
        </div>
      </main>
    );
  }

  if (!token) {
    return (
      <main className="flex-1 bg-[#f8f9fa]">
        <AccountHero />

        <div className="mx-auto w-full max-w-285 px-4 py-8 lg:py-10">
          <LoadingCard message="Loading your profile..." />
        </div>
      </main>
    );
  }

  return (
    <ProfileSession
      key={sessionKey}
      user={user}
      token={token}
      setSession={setSession}
    />
  );
}

function ProfileSession({
  user,
  token,
  setSession,
}: {
  user: AuthUser | null;
  token: string;
  setSession: (data: { token: string; user: AuthUser }) => void;
}) {
  const [profile, setProfile] = useState<ProfileUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryVersion, setRetryVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;

    void getMe(token)
      .then((data) => {
        if (cancelled) return;

        setProfile(data);
        setIsLoading(false);
      })
      .catch((error) => {
        if (cancelled) return;

        setLoadError(
          error instanceof Error
            ? error.message
            : "Unable to load your profile. Please try again.",
        );
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, retryVersion]);

  function retryProfile() {
    setLoadError("");
    setIsLoading(true);
    setRetryVersion((version) => version + 1);
  }

  function handleProfileSaved(values: ProfileDetailsFormValues) {
    setProfile((current) =>
      current
        ? {
            ...current,
            name: values.name,
            email: values.email,
            phone: values.phone,
          }
        : current,
    );

    if (
      user &&
      token &&
      (user.name !== values.name || user.email !== values.email)
    ) {
      setSession({
        token,
        user: { ...user, name: values.name, email: values.email },
      });
    }
  }

  if (isLoading && !profile) {
    return (
      <main className="flex-1 bg-[#f8f9fa]">
        <AccountHero />

        <div className="mx-auto w-full max-w-285 px-4 py-8 lg:py-10">
          <LoadingCard message="Loading your profile..." />
        </div>
      </main>
    );
  }

  if (loadError && !profile) {
    return (
      <main className="flex-1 bg-[#f8f9fa]">
        <AccountHero />

        <div className="mx-auto w-full max-w-285 px-4 py-8 lg:py-10">
          <div className="mx-auto w-full max-w-md rounded-2xl border border-red-100 bg-white p-7 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
              <AlertTriangle size={30} aria-hidden="true" />
            </div>

            <h2 className="mt-5 text-xl font-bold text-gray-900">
              Unable to Load Your Profile
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              We could not retrieve your account details. Please check your
              connection and try again.
            </p>

            <p
              role="alert"
              className="mt-4 rounded-lg bg-red-50 p-3 text-left text-xs text-red-600"
            >
              {loadError}
            </p>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={retryProfile}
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
        </div>
      </main>
    );
  }

  if (!profile || !token) {
    return (
      <main className="flex-1 bg-[#f8f9fa]">
        <AccountHero />

        <div className="mx-auto w-full max-w-285 px-4 py-8 lg:py-10">
          <LoadingCard message="Loading your profile..." />
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-[#f8f9fa]">
      <AccountHero />

      <div className="mx-auto w-full max-w-285 px-4 py-8 lg:py-10">
        <div className="grid gap-6 md:grid-cols-[200px_minmax(0,1fr)] lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)]">
          <AccountNav />

          <div>
            <header>
              <h2 className="text-xl font-bold text-[#0f172a]">
                Account Settings
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Update your profile information and change your password
              </p>
            </header>

            <div className="mt-5 space-y-5">
              <ProfileDetailsCard
                profile={profile}
                token={token}
                onSaved={handleProfileSaved}
              />

              <ChangePasswordCard token={token} />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

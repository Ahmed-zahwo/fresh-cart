"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";

import { usePasswordRecovery } from "@/context/PasswordRecoveryContext";

import RecoveryLayout from "./RecoveryLayout";
import ResetPasswordForm from "./ResetPasswordForm";

export default function ResetPasswordView() {
  const { email, verified } = usePasswordRecovery();
  const [session] = useState(() => ({ email, verified }));

  if (!session.email || !session.verified) {
    return (
      <RecoveryLayout
        title="Session Expired"
        subtitle="We could not find your reset request. Please start again to receive a new code."
        currentStep={1}
      >
        <div className="space-y-5">
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700"
          >
            <AlertTriangle
              size={17}
              aria-hidden="true"
              className="mt-0.5 shrink-0"
            />

            <span>
              Your recovery details are no longer available. This can happen
              after refreshing the page or opening this page directly.
            </span>
          </div>

          <Link
            href="/forgot-password"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary text-base font-semibold text-white shadow-sm transition hover:bg-green-700 lg:h-[50px]"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Forgot Password
          </Link>
        </div>
      </RecoveryLayout>
    );
  }

  return (
    <RecoveryLayout
      title="Create New Password"
      subtitle="Your new password must be different from previous passwords"
      currentStep={3}
    >
      <ResetPasswordForm email={session.email} />
    </RecoveryLayout>
  );
}

import type { Metadata } from "next";

import ForgotPasswordForm from "@/components/auth/password-reset/ForgotPasswordForm";
import RecoveryLayout from "@/components/auth/password-reset/RecoveryLayout";

export const metadata: Metadata = {
  title: "Forgot Password | FreshCart",
};

export default function ForgotPasswordPage() {
  return (
    <RecoveryLayout
      title="Forgot Password?"
      subtitle="No worries, we'll send you a reset code"
      currentStep={1}
    >
      <ForgotPasswordForm />
    </RecoveryLayout>
  );
}

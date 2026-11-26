import type { Metadata } from "next";

import ResetPasswordView from "@/components/auth/password-reset/ResetPasswordView";

export const metadata: Metadata = {
  title: "Reset Password | FreshCart",
};

export default function ResetPasswordPage() {
  return <ResetPasswordView />;
}

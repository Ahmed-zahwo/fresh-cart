import type { Metadata } from "next";

import VerifyResetCodeView from "@/components/auth/password-reset/VerifyResetCodeView";

export const metadata: Metadata = {
  title: "Verify Reset Code | FreshCart",
};

export default function VerifyResetCodePage() {
  return <VerifyResetCodeView />;
}

"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function GuestOnlyGuard({ children }: { children: ReactNode }) {
  const { isAuthReady, isLoggedIn } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthReady && isLoggedIn) {
      router.replace("/");
    }
  }, [isAuthReady, isLoggedIn, router]);

  if (!isAuthReady || isLoggedIn) return null;

  return children;
}

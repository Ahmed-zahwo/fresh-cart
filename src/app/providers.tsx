
"use client";

import type { ReactNode } from "react";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { PasswordRecoveryProvider } from "@/context/PasswordRecoveryContext";
import { WishlistProvider } from "@/context/WishlistContext";

export default function Providers({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <PasswordRecoveryProvider>{children}</PasswordRecoveryProvider>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}

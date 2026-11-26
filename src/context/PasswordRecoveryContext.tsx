"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

type PasswordRecoveryContextValue = {
  email: string | null;
  verified: boolean;
  startRecovery: (email: string) => void;
  markVerified: () => void;
  clearRecovery: () => void;
};

const PasswordRecoveryContext =
  createContext<PasswordRecoveryContextValue | null>(null);

export function PasswordRecoveryProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [email, setEmail] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);

  return (
    <PasswordRecoveryContext.Provider
      value={{
        email,
        verified,
        startRecovery: (value) => {
          setEmail(value.trim());
          setVerified(false);
        },
        markVerified: () => setVerified(true),
        clearRecovery: () => {
          setEmail(null);
          setVerified(false);
        },
      }}
    >
      {children}
    </PasswordRecoveryContext.Provider>
  );
}

export function usePasswordRecovery() {
  const context = useContext(PasswordRecoveryContext);

  if (!context) {
    throw new Error(
      "usePasswordRecovery must be used within PasswordRecoveryProvider",
    );
  }

  return context;
}

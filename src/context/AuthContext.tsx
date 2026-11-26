
"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import type { AuthUser } from "@/types/auth";

type AuthData = {
  token: string;
  user: AuthUser;
};

const EMPTY_AUTH_SNAPSHOT = Symbol("freshcart-auth-empty");
type AuthSnapshot = string | typeof EMPTY_AUTH_SNAPSHOT | null;
type AuthStorageSource = "local" | "session";

let lastKnownSnapshot: AuthSnapshot = null;

type AuthContextType = {
  isAuthReady: boolean;
  user: AuthUser | null;
  token: string | null;
  isLoggedIn: boolean;
  setSession: (data: AuthData, rememberMe?: boolean) => void;
  logout: () => void;
};

const AUTH_STORAGE_KEY = "freshcart-auth";
const AUTH_CHANGE_EVENT = "freshcart-auth-change";

const AuthContext = createContext<AuthContextType | null>(null);

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(AUTH_CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(AUTH_CHANGE_EVENT, callback);
  };
}

function getSnapshot(): AuthSnapshot {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const sessionData = sessionStorage.getItem(AUTH_STORAGE_KEY);
    const localData = localStorage.getItem(AUTH_STORAGE_KEY);
    const snapshot =
      sessionData !== null
        ? `session:${sessionData}`
        : localData !== null
          ? `local:${localData}`
          : EMPTY_AUTH_SNAPSHOT;

    lastKnownSnapshot = snapshot;
    return snapshot;
  } catch {
    return lastKnownSnapshot ?? EMPTY_AUTH_SNAPSHOT;
  }
}

function getServerSnapshot(): AuthSnapshot {
  return null;
}

function readStoredAuth() {
  const sessionData = sessionStorage.getItem(AUTH_STORAGE_KEY);
  const localData = localStorage.getItem(AUTH_STORAGE_KEY);

  if (sessionData !== null) {
    return { source: "session" as const, data: sessionData };
  }

  if (localData !== null) {
    return { source: "local" as const, data: localData };
  }

  return null;
}

function restoreStorageValue(storage: Storage, value: string | null) {
  if (value === null) {
    storage.removeItem(AUTH_STORAGE_KEY);
  } else {
    storage.setItem(AUTH_STORAGE_KEY, value);
  }
}

function saveAuthData(data: AuthData, rememberMe?: boolean) {
  const currentAuth = readStoredAuth();
  const source: AuthStorageSource =
    rememberMe === undefined
      ? currentAuth?.source ?? "local"
      : rememberMe
        ? "local"
        : "session";
  const serializedData = JSON.stringify(data);
  const previousLocalData = localStorage.getItem(AUTH_STORAGE_KEY);
  const previousSessionData = sessionStorage.getItem(AUTH_STORAGE_KEY);

  try {
    if (source === "local") {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
      localStorage.setItem(AUTH_STORAGE_KEY, serializedData);
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.setItem(AUTH_STORAGE_KEY, serializedData);
    }
  } catch (error) {
    try {
      restoreStorageValue(localStorage, previousLocalData);
    } catch {
      // Keep the original storage error for the caller.
    }

    try {
      restoreStorageValue(sessionStorage, previousSessionData);
    } catch {
      // Keep the original storage error for the caller.
    }

    throw error;
  }

  lastKnownSnapshot = `${source}:${serializedData}`;
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

function removeAuthData() {
  let storageError: unknown;

  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch (error) {
    storageError = error;
  }

  try {
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
  } catch (error) {
    storageError ??= error;
  }

  getSnapshot();
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));

  if (storageError) {
    throw storageError;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const isAuthReady = snapshot !== null;

  const authData = useMemo<AuthData | null>(() => {
    if (snapshot === null || snapshot === EMPTY_AUTH_SNAPSHOT) return null;

    try {
      const dataStart = snapshot.indexOf(":");
      return JSON.parse(snapshot.slice(dataStart + 1)) as AuthData;
    } catch {
      return null;
    }
  }, [snapshot]);

  const value = useMemo<AuthContextType>(
    () => ({
      isAuthReady,
      user: authData?.user ?? null,
      token: authData?.token ?? null,
      isLoggedIn: Boolean(authData?.token),
      setSession: saveAuthData,
      logout: removeAuthData,
    }),
    [authData, isAuthReady]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}

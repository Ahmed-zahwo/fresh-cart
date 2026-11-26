"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { useAuth } from "@/context/AuthContext";
import {
  addToWishlist as addWishlistItem,
  getWishlist,
  removeFromWishlist as removeWishlistItem,
} from "@/services/wishlist.service";
import type { Product } from "@/types/product";

interface WishlistContextType {
  wishlistItems: Product[];
  wishlistCount: number;
  isReady: boolean;
  isLoading: boolean;
  error: string | null;
  loadError: string | null;
  mutationErrors: Record<string, string>;
  isSaved: (productId: string) => boolean;
  isProductPending: (productId: string) => boolean;
  addToWishlist: (productId: string) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(
  undefined
);

const EMPTY_PRODUCTS: Product[] = [];

interface SessionStamp {
  identity: string;
  token: string | null;
  generation: number;
}

interface WishlistState extends SessionStamp {
  products: Product[];
}

interface SessionValue<T> {
  session: SessionStamp;
  value: T;
}

interface LoadError {
  requestId: number;
  message: string;
}

interface MutationError {
  operationId: number;
  message: string;
}

function matchesSession(
  candidate: SessionStamp | null | undefined,
  session: SessionStamp
) {
  return (
    candidate?.identity === session.identity &&
    candidate.token === session.token &&
    candidate.generation === session.generation
  );
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { isAuthReady, token, user } = useAuth();

  const accountKey =
    user?._id ?? user?.email ?? (token ? token.slice(0, 16) : "");
  const sessionIdentity = JSON.stringify([accountKey, token]);
  const [sessionEpoch, setSessionEpoch] = useState({
    identity: sessionIdentity,
    generation: 0,
  });
  const sessionRef = useRef<SessionStamp>({
    identity: sessionIdentity,
    token,
    generation: sessionEpoch.generation,
  });

  // Advance the generation at commit, before passive effects or async
  // continuations can apply data from the previous authentication session.
  /* eslint-disable react-hooks/set-state-in-effect -- The session epoch must advance at the auth commit boundary so A-to-B-to-A sessions remain distinct before paint. */
  useLayoutEffect(() => {
    if (sessionEpoch.identity === sessionIdentity) return;

    const nextGeneration = sessionEpoch.generation + 1;
    sessionRef.current = {
      identity: sessionIdentity,
      token,
      generation: nextGeneration,
    };
    setSessionEpoch({ identity: sessionIdentity, generation: nextGeneration });
  }, [sessionIdentity, token, sessionEpoch]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const sessionGeneration =
    sessionEpoch.identity === sessionIdentity
      ? sessionEpoch.generation
      : sessionEpoch.generation + 1;
  const session = useMemo<SessionStamp>(
    () => ({ identity: sessionIdentity, token, generation: sessionGeneration }),
    [sessionIdentity, token, sessionGeneration]
  );

  const isSessionCurrent = useCallback(
    (candidate: SessionStamp) =>
      sessionRef.current.identity === candidate.identity &&
      sessionRef.current.token === candidate.token &&
      sessionRef.current.generation === candidate.generation,
    []
  );

  const [state, setState] = useState<WishlistState | null>(null);
  const [readySession, setReadySession] = useState<SessionStamp | null>(null);
  const [loadState, setLoadState] = useState<SessionValue<number> | null>(null);
  const [loadErrorState, setLoadErrorState] =
    useState<SessionValue<LoadError | null> | null>(null);
  const [mutationErrorState, setMutationErrorState] = useState<
    SessionValue<Record<string, MutationError>> | null
  >(null);
  const [pendingState, setPendingState] =
    useState<SessionValue<string[]> | null>(null);

  const requestIdRef = useRef(0);
  const lastAppliedRequestIdRef = useRef(0);
  const pendingRef = useRef<
    Map<string, { operationId: number; session: SessionStamp }>
  >(new Map());
  const operationIdRef = useRef(0);
  const mutationQueuesRef = useRef<Map<number, Promise<void>>>(new Map());

  // Session tags hide previous-account data immediately, including when an
  // account switches away and later returns before its old request settles.
  const wishlistItems =
    matchesSession(state, session) ? state!.products : EMPTY_PRODUCTS;
  const isReady =
    isAuthReady &&
    (!token || matchesSession(readySession, session));
  const isLoading = Boolean(
    isAuthReady &&
      token &&
      (!isReady ||
        (matchesSession(loadState?.session, session) && loadState!.value > 0))
  );
  const loadError = matchesSession(loadErrorState?.session, session)
    ? loadErrorState!.value?.message ?? null
    : null;
  const mutationErrors = useMemo<Record<string, string>>(() => {
    if (!matchesSession(mutationErrorState?.session, session)) return {};

    return Object.fromEntries(
      Object.entries(mutationErrorState!.value).map(([productId, item]) => [
        productId,
        item.message,
      ])
    );
  }, [mutationErrorState, session]);
  // Keep the legacy error property available for existing consumers while
  // exposing load and product-scoped mutation errors separately.
  const error = loadError ?? Object.values(mutationErrors)[0] ?? null;
  const pendingProductIds = useMemo(
    () =>
      matchesSession(pendingState?.session, session)
        ? pendingState!.value
        : [],
    [pendingState, session]
  );

  const beginLoad = useCallback(
    (loadSession: SessionStamp) => {
      if (!isSessionCurrent(loadSession)) return;

      setLoadState((current) => ({
        session: loadSession,
        value:
          matchesSession(current?.session, loadSession) &&
          current?.session.generation === loadSession.generation
            ? current.value + 1
            : 1,
      }));
    },
    [isSessionCurrent]
  );

  const endLoad = useCallback(
    (loadSession: SessionStamp) => {
      if (!isSessionCurrent(loadSession)) return;

      setLoadState((current) => {
        if (
          current?.session.identity !== loadSession.identity ||
          current.session.token !== loadSession.token ||
          current.session.generation !== loadSession.generation
        ) {
          return current;
        }

        return { session: loadSession, value: Math.max(0, current.value - 1) };
      });
    },
    [isSessionCurrent]
  );

  useEffect(() => {
    if (!isAuthReady) return;

    const requestId = ++requestIdRef.current;

    if (!token) {
      return;
    }

    let cancelled = false;

    getWishlist(token)
      .then((response) => {
        if (cancelled || !isSessionCurrent(session)) return;
        if (requestId <= lastAppliedRequestIdRef.current) return;

        lastAppliedRequestIdRef.current = requestId;
        setState({ ...session, products: response.data });
        setLoadErrorState((current) => {
          if (
            !current ||
            !matchesSession(current.session, session) ||
            !current.value ||
            current.value.requestId > requestId
          ) {
            return current;
          }

          return { session, value: null };
        });
      })
      .catch((loadError: unknown) => {
        if (cancelled || !isSessionCurrent(session)) return;
        if (requestId <= lastAppliedRequestIdRef.current) return;

        setLoadErrorState((current) => {
          if (
            current &&
            matchesSession(current.session, session) &&
            current.value &&
            current.value.requestId > requestId
          ) {
            return current;
          }

          return {
            session,
            value: {
              requestId,
              message: getErrorMessage(
                loadError,
                "Unable to load your wishlist."
              ),
            },
          };
        });
      })
      .finally(() => {
        if (!cancelled && isSessionCurrent(session)) {
          setReadySession(session);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    isAuthReady,
    token,
    sessionIdentity,
    sessionGeneration,
    session,
    isSessionCurrent,
  ]);

  const refreshWishlist = useCallback(async () => {
    if (!token || !isSessionCurrent(session)) return;

    const requestId = ++requestIdRef.current;
    setLoadErrorState((current) => {
      if (
        current &&
        matchesSession(current.session, session) &&
        current.value &&
        current.value.requestId > requestId
      ) {
        return current;
      }

      return { session, value: null };
    });
    beginLoad(session);

    try {
      const response = await getWishlist(token);
      if (!isSessionCurrent(session)) return;
      if (requestId <= lastAppliedRequestIdRef.current) return;

      lastAppliedRequestIdRef.current = requestId;
      setState({ ...session, products: response.data });
      setLoadErrorState((current) => {
        if (
          !current ||
          !matchesSession(current.session, session) ||
          !current.value ||
          current.value.requestId > requestId
        ) {
          return current;
        }

        return { session, value: null };
      });
    } catch (refreshError) {
      if (!isSessionCurrent(session)) return;
      if (requestId <= lastAppliedRequestIdRef.current) return;

      setLoadErrorState((current) => {
        if (
          current &&
          matchesSession(current.session, session) &&
          current.value &&
          current.value.requestId > requestId
        ) {
          return current;
        }

        return {
          session,
          value: {
            requestId,
            message: getErrorMessage(
              refreshError,
              "Unable to refresh your wishlist."
            ),
          },
        };
      });
    } finally {
      endLoad(session);
    }
  }, [token, session, isSessionCurrent, beginLoad, endLoad]);

  const runMutation = useCallback(
    (productId: string, action: "add" | "remove"): Promise<void> => {
      if (!token || !isSessionCurrent(session)) return Promise.resolve();

      const pendingOwner = pendingRef.current.get(productId);
      if (
        pendingOwner?.session.identity === session.identity &&
        pendingOwner.session.generation === session.generation
      ) {
        return Promise.resolve();
      }

      const saved = wishlistItems.some((product) => product._id === productId);
      if (action === "add" ? saved : !saved) return Promise.resolve();

      const operationId = ++operationIdRef.current;
      pendingRef.current.set(productId, { operationId, session });
      setPendingState((current) => ({
        session,
        value:
          current?.session.identity === session.identity &&
          current.session.generation === session.generation
            ? Array.from(new Set([...current.value, productId]))
            : [productId],
      }));
      setMutationErrorState((current) => {
        const errors = current && matchesSession(current.session, session)
          ? current.value
          : {};
        const nextErrors = { ...errors };
        delete nextErrors[productId];
        return { session, value: nextErrors };
      });

      // Each session has its own serial queue; stale queued work checks its
      // captured session before sending any request.
      const previousTask =
        mutationQueuesRef.current.get(session.generation) ?? Promise.resolve();
      const task = previousTask.then(async () => {
        try {
          if (!isSessionCurrent(session)) return;

          if (action === "add") {
            await addWishlistItem(token, productId);
          } else {
            await removeWishlistItem(token, productId);
          }

          if (!isSessionCurrent(session)) return;

          const requestId = ++requestIdRef.current;
          if (!isSessionCurrent(session)) return;
          const response = await getWishlist(token);

          if (!isSessionCurrent(session)) return;
          if (requestId <= lastAppliedRequestIdRef.current) return;

          lastAppliedRequestIdRef.current = requestId;
          setState({ ...session, products: response.data });
        } catch (mutationError) {
          const currentOwner = pendingRef.current.get(productId);
          if (
            isSessionCurrent(session) &&
            currentOwner?.operationId === operationId
          ) {
            setMutationErrorState((current) => {
              const errors = current && matchesSession(current.session, session)
                ? current.value
                : {};

              return {
                session,
                value: {
                  ...errors,
                  [productId]: {
                    operationId,
                    message: getErrorMessage(
                      mutationError,
                      "Unable to update your wishlist."
                    ),
                  },
                },
              };
            });
          }
        } finally {
          const currentOwner = pendingRef.current.get(productId);
          if (currentOwner?.operationId === operationId) {
            pendingRef.current.delete(productId);

            if (isSessionCurrent(session)) {
              setPendingState((current) => {
                if (
                  current?.session.identity !== session.identity ||
                  current.session.generation !== session.generation
                ) {
                  return current;
                }

                return {
                  session,
                  value: current.value.filter((id) => id !== productId),
                };
              });
            }
          }
        }
      });

      const settledTask = task.catch(() => {});
      mutationQueuesRef.current.set(session.generation, settledTask);
      void settledTask.finally(() => {
        if (mutationQueuesRef.current.get(session.generation) === settledTask) {
          mutationQueuesRef.current.delete(session.generation);
        }
      });

      return task;
    },
    [token, session, wishlistItems, isSessionCurrent]
  );

  function addToWishlist(productId: string) {
    return runMutation(productId, "add");
  }

  function removeFromWishlist(productId: string) {
    return runMutation(productId, "remove");
  }

  const savedIds = useMemo(
    () => new Set(wishlistItems.map((product) => product._id)),
    [wishlistItems]
  );

  const isSaved = useCallback(
    (productId: string) => savedIds.has(productId),
    [savedIds]
  );

  const isProductPending = useCallback(
    (productId: string) => pendingProductIds.includes(productId),
    [pendingProductIds]
  );

  const value: WishlistContextType = {
    wishlistItems,
    wishlistCount: wishlistItems.length,
    isReady,
    isLoading,
    error,
    loadError,
    mutationErrors,
    isSaved,
    isProductPending,
    addToWishlist,
    removeFromWishlist,
    refreshWishlist,
  };

  return (
    <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error("useWishlist must be used within WishlistProvider");
  }

  return context;
}

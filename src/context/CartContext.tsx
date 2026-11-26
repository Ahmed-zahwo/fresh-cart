
"use client";

import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { useAuth } from "@/context/AuthContext";
import type { Product } from "@/types/product";

import {
  getServerCart,
  addServerCartItem,
  updateServerCartItem,
  removeServerCartItem,
  clearServerCart,
  mapServerCartItems,
} from "@/services/cart.service";

import type {
  CartApiItem,
  CartApiResponse,
} from "@/services/cart.service";

export interface CartItem {
  product: Product;
  quantity: number;
}

type SyncPlanItem = {
  productId: string;
  count: number;
};

type SyncPlan = {
  items: SyncPlanItem[];
};

interface CartContextType {
  cartItems: CartItem[];
  isReady: boolean;
  sessionIdentity: string;
  addToCart: (product: Product, quantity?: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<{
    items: CartItem[];
    cartId: string | null;
  }>;
  cartCount: number;
  cartTotal: number;
  isSyncing: boolean;
  syncError: string | null;
  retrySync: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = "freshcart-cart";
const EMPTY_CART: CartItem[] = [];

function getSyncPlanKey(accountKey: string) {
  return `freshcart-cart-sync:${encodeURIComponent(accountKey)}`;
}

function readGuestCart(): CartItem[] {
  let savedCart: string | null;

  try {
    savedCart = localStorage.getItem(CART_STORAGE_KEY);
  } catch {
    return [];
  }

  if (!savedCart) return [];

  try {
    const parsed: unknown = JSON.parse(savedCart);

    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    try {
      localStorage.removeItem(CART_STORAGE_KEY);
    } catch {
      // Storage may also be unavailable during cleanup; use the safe empty fallback.
    }

    return [];
  }
}

function saveGuestCart(items: CartItem[]) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
}

function getServerProducts(response: CartApiResponse): CartApiItem[] {
  return response.data?.products ?? [];
}

// Update local React state using the server response.
// No additional GET request is needed after a successful mutation.
function mapCartResponse(response: CartApiResponse): CartItem[] {
  return mapServerCartItems(getServerProducts(response));
}

// Merge guest cart with the server cart.
function createSyncPlan(
  serverProducts: CartApiItem[],
  guestItems: CartItem[]
): SyncPlan {
  const merged = new Map<string, CartItem>();

  const serverItems = mapServerCartItems(serverProducts);

  serverItems.forEach((item) => {
    merged.set(item.product._id, item);
  });

  guestItems.forEach((guestItem) => {
    const productId = guestItem.product._id;
    const existingItem = merged.get(productId);

    const targetQuantity = Math.min(
      (existingItem?.quantity ?? 0) + guestItem.quantity,
      guestItem.product.quantity
    );

    if (targetQuantity <= 0) return;

    merged.set(productId, {
      product: guestItem.product,
      quantity: targetQuantity,
    });
  });

  return {
    items: Array.from(merged.values()).map((item) => ({
      productId: item.product._id,
      count: item.quantity,
    })),
  };
}

// Synchronize using a saved plan.
// The plan remains saved until every server operation succeeds.
async function synchronizeCart(
  token: string,
  accountKey: string,
  assertCurrentSession: () => void
): Promise<CartItem[]> {
  assertCurrentSession();

  const planKey = getSyncPlanKey(accountKey);

  let plan: SyncPlan | null = null;

  const savedPlan = localStorage.getItem(planKey);

  if (savedPlan) {
    try {
      plan = JSON.parse(savedPlan) as SyncPlan;
    } catch {
      localStorage.removeItem(planKey);
    }
  }

  const initialResponse = await getServerCart(token);
  assertCurrentSession();

  const initialProducts = getServerProducts(initialResponse);

  if (!plan) {
    assertCurrentSession();
    plan = createSyncPlan(initialProducts, readGuestCart());

    // Save the exact target quantities before modifying the server cart.
    assertCurrentSession();
    localStorage.setItem(planKey, JSON.stringify(plan));
  }

  // Keep the latest complete server response.
  let latestResponse = initialResponse;

  for (const item of plan.items) {
    assertCurrentSession();

    const existingItem = initialProducts.find(
      (serverItem) => serverItem.product._id === item.productId
    );

    if (existingItem) {
      if (existingItem.count !== item.count) {
        latestResponse = await updateServerCartItem(
          token,
          item.productId,
          item.count
        );
        assertCurrentSession();
      }
    } else {
      latestResponse = await addServerCartItem(
        token,
        item.productId
      );
      assertCurrentSession();

      if (item.count > 1) {
        latestResponse = await updateServerCartItem(
          token,
          item.productId,
          item.count
        );
        assertCurrentSession();
      }
    }
  }

  const finalItems = mapCartResponse(latestResponse);

  // Remove the guest cart only after synchronization succeeds.
  assertCurrentSession();
  localStorage.removeItem(CART_STORAGE_KEY);
  assertCurrentSession();
  localStorage.removeItem(planKey);

  return finalItems;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { token, user } = useAuth();

  const accountKey =
    user?._id ?? user?.email ?? (token ? token.slice(0, 16) : "");
  const sessionIdentity = JSON.stringify([accountKey, token]);
  const sessionGenerationRef = useRef({
    identity: sessionIdentity,
    generation: 0,
  });

  // Update the generation during commit, before passive cart-loading effects run.
  useLayoutEffect(() => {
    if (sessionGenerationRef.current.identity === sessionIdentity) return;

    sessionGenerationRef.current = {
      identity: sessionIdentity,
      generation: sessionGenerationRef.current.generation + 1,
    };
  }, [sessionIdentity]);

  const captureSessionGeneration = useCallback(
    () => sessionGenerationRef.current.generation,
    []
  );

  const isSessionGenerationCurrent = useCallback(
    (generation: number) =>
      sessionGenerationRef.current.identity === sessionIdentity &&
      sessionGenerationRef.current.generation === generation,
    [sessionIdentity]
  );

  const assertSessionGenerationCurrent = useCallback(
    (generation: number) => {
      if (!isSessionGenerationCurrent(generation)) {
        throw new Error("Cart session changed while synchronizing.");
      }
    },
    [isSessionGenerationCurrent]
  );

  const [storedCartItems, setCartItems] = useState<CartItem[]>([]);
  const [hasHydratedGuestCart, setHasHydratedGuestCart] = useState(false);
  const [readySessionIdentity, setReadySessionIdentity] = useState<string | null>(null);
  const isReady =
    hasHydratedGuestCart && readySessionIdentity === sessionIdentity;
  const cartItems = isReady ? storedCartItems : EMPTY_CART;
  const [isSyncingState, setIsSyncing] = useState(false);
  const isSyncing = isSyncingState || !isReady;
  const [syncError, setSyncError] = useState<string | null>(null);
  const [retryVersion, setRetryVersion] = useState(0);
  const initialSessionGenerationRef = useRef(0);

  // Load the guest cart after the component mounts.
  /* eslint-disable react-hooks/set-state-in-effect -- This effect intentionally hydrates browser-only localStorage after mount to preserve the server/hydration snapshot. */
  useEffect(() => {
    if (
      sessionGenerationRef.current.generation ===
      initialSessionGenerationRef.current
    ) {
      setCartItems(readGuestCart());
    }

    setHasHydratedGuestCart(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Switch between guest cart and authenticated server cart.
  useEffect(() => {
    if (!hasHydratedGuestCart) return;

    let cancelled = false;
    const sessionGeneration = captureSessionGeneration();
    const assertCurrentSession = () =>
      assertSessionGenerationCurrent(sessionGeneration);

    async function loadCart() {
      if (!isSessionGenerationCurrent(sessionGeneration)) return;

      if (!token) {
        setCartItems(readGuestCart());
        setIsSyncing(false);
        setSyncError(null);
        setReadySessionIdentity(sessionIdentity);
        return;
      }

      // Never display the previous account's cart while loading another account.
      setCartItems([]);
      setReadySessionIdentity(null);
      setIsSyncing(true);
      setSyncError(null);

      try {
        const serverItems = await synchronizeCart(
          token,
          accountKey,
          assertCurrentSession
        );

        if (!cancelled && isSessionGenerationCurrent(sessionGeneration)) {
          setCartItems(serverItems);
          setReadySessionIdentity(sessionIdentity);
        }
      } catch (error) {
        if (!cancelled && isSessionGenerationCurrent(sessionGeneration)) {
          setCartItems(readGuestCart());
          setReadySessionIdentity(sessionIdentity);

          setSyncError(
            error instanceof Error
              ? error.message
              : "Cart synchronization failed."
          );
        }
      } finally {
        if (!cancelled && isSessionGenerationCurrent(sessionGeneration)) {
          setIsSyncing(false);
        }
      }
    }

    loadCart();

    return () => {
      cancelled = true;
    };
  }, [
    hasHydratedGuestCart,
    token,
    accountKey,
    sessionIdentity,
    retryVersion,
    captureSessionGeneration,
    isSessionGenerationCurrent,
    assertSessionGenerationCurrent,
  ]);

  // Prevent cart actions while synchronization is running or has failed.
  function ensureCartIsReady() {
    if (!isReady) {
      throw new Error("Please wait until your cart finishes loading.");
    }

    if (isSyncing) {
      throw new Error("Please wait until cart synchronization finishes.");
    }

    if (syncError) {
      throw new Error(
        "Please retry cart synchronization before changing your cart."
      );
    }
  }

  // Add product to cart.
  async function addToCart(product: Product, quantity = 1) {
    ensureCartIsReady();
    const sessionGeneration = captureSessionGeneration();

    if (!isSessionGenerationCurrent(sessionGeneration)) return;

    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      product.quantity <= 0
    ) {
      return;
    }

    // Guest cart: update local storage only.
    if (!token) {
      setCartItems((currentItems) => {
        if (!isSessionGenerationCurrent(sessionGeneration)) return currentItems;

        const existingItem = currentItems.find(
          (item) => item.product._id === product._id
        );

        let updatedItems: CartItem[];

        if (existingItem) {
          updatedItems = currentItems.map((item) =>
            item.product._id === product._id
              ? {
                  ...item,
                  quantity: Math.min(
                    item.quantity + quantity,
                    product.quantity
                  ),
                }
              : item
          );
        } else {
          updatedItems = [
            ...currentItems,
            {
              product,
              quantity: Math.min(quantity, product.quantity),
            },
          ];
        }

        saveGuestCart(updatedItems);

        return updatedItems;
      });

      return;
    }

    // Get current quantity to calculate the correct target quantity.
    const currentResponse = await getServerCart(token);
    if (!isSessionGenerationCurrent(sessionGeneration)) return;

    const currentProducts = getServerProducts(currentResponse);

    const existingItem = currentProducts.find(
      (item) => item.product._id === product._id
    );

    const currentQuantity = existingItem?.count ?? 0;

    const targetQuantity = Math.min(
      currentQuantity + quantity,
      product.quantity
    );

    if (targetQuantity <= currentQuantity) return;

    let updatedResponse: CartApiResponse;

    if (existingItem) {
      // PUT returns the complete updated cart.
      if (!isSessionGenerationCurrent(sessionGeneration)) return;
      updatedResponse = await updateServerCartItem(
        token,
        product._id,
        targetQuantity
      );
      if (!isSessionGenerationCurrent(sessionGeneration)) return;
    } else {
      // POST returns the complete updated cart.
      if (!isSessionGenerationCurrent(sessionGeneration)) return;
      updatedResponse = await addServerCartItem(
        token,
        product._id
      );
      if (!isSessionGenerationCurrent(sessionGeneration)) return;

      // POST adds one item. Use PUT only if more than one is requested.
      if (targetQuantity > 1) {
        if (!isSessionGenerationCurrent(sessionGeneration)) return;
        updatedResponse = await updateServerCartItem(
          token,
          product._id,
          targetQuantity
        );
        if (!isSessionGenerationCurrent(sessionGeneration)) return;
      }
    }

    if (!isSessionGenerationCurrent(sessionGeneration)) return;
    setCartItems(mapCartResponse(updatedResponse));
  }

  // Update product quantity.
  async function updateQuantity(productId: string, quantity: number) {
    ensureCartIsReady();
    const sessionGeneration = captureSessionGeneration();

    if (!isSessionGenerationCurrent(sessionGeneration)) return;

    if (!Number.isInteger(quantity) || quantity < 1) return;

    if (!token) {
      setCartItems((currentItems) => {
        if (!isSessionGenerationCurrent(sessionGeneration)) return currentItems;

        const updatedItems = currentItems.map((item) =>
          item.product._id === productId
            ? {
                ...item,
                quantity: Math.max(
                  1,
                  Math.min(quantity, item.product.quantity)
                ),
              }
            : item
        );

        saveGuestCart(updatedItems);

        return updatedItems;
      });

      return;
    }

    // PUT response already contains the complete updated cart.
    const response = await updateServerCartItem(
      token,
      productId,
      quantity
    );

    if (!isSessionGenerationCurrent(sessionGeneration)) return;
    setCartItems(mapCartResponse(response));
  }

  // Remove one product from cart.
  async function removeFromCart(productId: string) {
    ensureCartIsReady();
    const sessionGeneration = captureSessionGeneration();

    if (!isSessionGenerationCurrent(sessionGeneration)) return;

    if (!token) {
      setCartItems((currentItems) => {
        if (!isSessionGenerationCurrent(sessionGeneration)) return currentItems;

        const updatedItems = currentItems.filter(
          (item) => item.product._id !== productId
        );

        saveGuestCart(updatedItems);

        return updatedItems;
      });

      return;
    }

    // DELETE response contains the remaining cart.
    const response = await removeServerCartItem(token, productId);

    if (!isSessionGenerationCurrent(sessionGeneration)) return;
    setCartItems(mapCartResponse(response));
  }

  // Clear the complete cart.
  async function clearCart() {
    ensureCartIsReady();
    const sessionGeneration = captureSessionGeneration();

    if (!isSessionGenerationCurrent(sessionGeneration)) return;

    if (!token) {
      if (!isSessionGenerationCurrent(sessionGeneration)) return;
      localStorage.removeItem(CART_STORAGE_KEY);
      setCartItems([]);
      return;
    }

    // The clear response contains an empty products array.
    const response = await clearServerCart(token);

    if (!isSessionGenerationCurrent(sessionGeneration)) return;
    setCartItems(mapCartResponse(response));
  }

  // Read the latest server cart without changing any server data.
  async function refreshCart() {
    if (!token) {
      throw new Error("You must be signed in to refresh your cart.");
    }

    const sessionGeneration = captureSessionGeneration();
    assertSessionGenerationCurrent(sessionGeneration);

    const response = await getServerCart(token);
    assertSessionGenerationCurrent(sessionGeneration);

    const latestItems = mapCartResponse(response);

    assertSessionGenerationCurrent(sessionGeneration);
    setCartItems(latestItems);

    assertSessionGenerationCurrent(sessionGeneration);

    return {
      items: latestItems,
      cartId: response.cartId ?? null,
    };
  }

  function retrySync() {
    setRetryVersion((version) => version + 1);
  }

  const cartCount = useMemo(
    () => cartItems.reduce((total, item) => total + item.quantity, 0),
    [cartItems]
  );

  const cartTotal = useMemo(
    () =>
      cartItems.reduce(
        (total, item) =>
          total +
          (item.product.priceAfterDiscount ?? item.product.price) *
            item.quantity,
        0
      ),
    [cartItems]
  );

  const value: CartContextType = {
    cartItems,
    isReady,
    sessionIdentity,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    refreshCart,
    cartCount,
    cartTotal,
    isSyncing,
    syncError,
    retrySync,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }

  return context;
}

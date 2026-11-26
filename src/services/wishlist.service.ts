import { apiRequest } from "./api";

import type {
  WishlistApiResponse,
  WishlistMutationResponse,
} from "@/types/wishlist";

export function getWishlist(token: string) {
  return apiRequest<WishlistApiResponse>("/wishlist", {
    headers: { token },
  });
}

export function addToWishlist(token: string, productId: string) {
  return apiRequest<WishlistMutationResponse>("/wishlist", {
    method: "POST",
    headers: { token },
    body: JSON.stringify({ productId }),
  });
}

export function removeFromWishlist(token: string, productId: string) {
  return apiRequest<WishlistMutationResponse>(
    `/wishlist/${encodeURIComponent(productId)}`,
    {
      method: "DELETE",
      headers: { token },
    }
  );
}

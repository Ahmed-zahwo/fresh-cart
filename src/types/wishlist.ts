import type { Product } from "@/types/product";

export interface WishlistApiResponse {
  status: string;
  count: number;
  data: Product[];
}

// POST/DELETE return product data in a different shape than GET,
// so mutation payloads are intentionally opaque.
export interface WishlistMutationResponse {
  status: string;
  message: string;
  data: unknown;
}

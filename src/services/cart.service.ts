
import type { Product } from "@/types/product";

const CART_API_URL = "https://ecommerce.routemisr.com/api/v2/cart";


export interface CartApiProduct {
  _id: string;
  title: string;
  slug: string;
  quantity: number;
  imageCover: string;
  category: {
    _id: string;
    name: string;
    slug?: string;
    image?: string;
  };
  brand: {
    _id: string;
    name: string;
    slug?: string;
    image?: string;
  };
  ratingsAverage: number;
}


export interface CartApiItem {
  _id: string;
  count: number;
  price: number;
  product: CartApiProduct;
}




// _id and cartOwner are optional because the empty-cart
// response does not include them.
export interface CartApiData {
  _id?: string;
  cartOwner?: string;
  products: CartApiItem[];
  totalCartPrice: number;
}


export interface CartApiResponse {
  status: string;
  message: string;
  numOfCartItems: number;
  cartId: string | null;
  data: CartApiData;
}


async function cartRequest<T>(
  endpoint: string,
  token: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);

  headers.set("token", token);

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${CART_API_URL}${endpoint}`, {
    ...options,
    cache: "no-store",
    headers,
  });

  const responseText = await response.text();

  let data: unknown = null;

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = { message: responseText };
    }
  }

  if (!response.ok) {
    const errorMessage =
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
        ? data.message
        : `Cart API Error: ${response.status}`;

    throw new Error(errorMessage);
  }

  return data as T;
}

// Get authenticated user's cart
export function getServerCart(token: string) {
  return cartRequest<CartApiResponse>("", token);
}

// Add product to server cart
export function addServerCartItem(
  token: string,
  productId: string
) {
  return cartRequest<CartApiResponse>("", token, {
    method: "POST",
    body: JSON.stringify({ productId }),
  });
}

// Update product quantity in server cart
export function updateServerCartItem(
  token: string,
  productId: string,
  count: number
) {
  if (!Number.isInteger(count) || count < 1) {
    throw new Error("Product quantity must be a positive integer.");
  }

  return cartRequest<CartApiResponse>(
    `/${encodeURIComponent(productId)}`,
    token,
    {
      method: "PUT",
      body: JSON.stringify({ count }),
    }
  );
}

// Remove one product from server cart
export function removeServerCartItem(
  token: string,
  productId: string
) {
  return cartRequest<CartApiResponse>(
    `/${encodeURIComponent(productId)}`,
    token,
    {
      method: "DELETE",
    }
  );
}

// Clear authenticated user's server cart
export function clearServerCart(token: string) {
  return cartRequest<CartApiResponse>("", token, {
    method: "DELETE",
  });
}

// Convert server cart items to the existing local CartItem structure
export function mapServerCartItems(
  items: CartApiItem[]
): { product: Product; quantity: number }[] {
  return items.map((item) => ({
    product: {
      _id: item.product._id,
      title: item.product.title,
      slug: item.product.slug,
      description: "",
      imageCover: item.product.imageCover,
      images: [item.product.imageCover],
      price: item.price,
      quantity: item.product.quantity,
      sold: 0,
      ratingsAverage: item.product.ratingsAverage,
      ratingsQuantity: 0,
      category: {
        _id: item.product.category._id,
        name: item.product.category.name,
      },
      brand: {
        _id: item.product.brand._id,
        name: item.product.brand.name,
      },
    },
    quantity: item.count,
  }));
}

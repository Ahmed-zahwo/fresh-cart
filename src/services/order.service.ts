import type {
  CreateCashOrderInput,
  ShippingAddress,
  UserOrder,
} from "@/types/order";

const ORDERS_API_URL = "https://ecommerce.routemisr.com/api/v2/orders";
const USER_ORDERS_API_URL = "https://ecommerce.routemisr.com/api/v1/orders";
const ONLINE_CHECKOUT_API_URL = "https://ecommerce.routemisr.com/api/v1/orders";

interface CreateOnlineCheckoutSessionInput {
  token: string;
  cartId: string;
  returnUrl: string;
  shippingAddress: ShippingAddress;
}

interface GetUserOrdersInput {
  token: string;
  userId: string;
}

function getErrorMessage(responseText: string, status: number) {
  if (!responseText) {
    return `Order API Error: ${status}`;
  }

  try {
    const data: unknown = JSON.parse(responseText);

    if (
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
    ) {
      return data.message;
    }
  } catch {
    // Fall back to the raw response text below.
  }

  return responseText;
}

async function readErrorMessage(response: Response) {
  return getErrorMessage(await response.text(), response.status);
}

export async function createCashOrder({
  token,
  cartId,
  shippingAddress,
}: CreateCashOrderInput): Promise<void> {
  const response = await fetch(
    `${ORDERS_API_URL}/${encodeURIComponent(cartId)}`,
    {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        token,
      },
      body: JSON.stringify({
        shippingAddress: {
          details: shippingAddress.details,
          phone: shippingAddress.phone,
          city: shippingAddress.city,
        },
      }),
    }
  );

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }
}

export interface OnlineCheckoutSession {
  url: string;
  success_url: string;
  cancel_url: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isHttpUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export async function createOnlineCheckoutSession({
  token,
  cartId,
  returnUrl,
  shippingAddress,
}: CreateOnlineCheckoutSessionInput): Promise<OnlineCheckoutSession> {
  const requestUrl = new URL(
    `${ONLINE_CHECKOUT_API_URL}/checkout-session/${encodeURIComponent(cartId)}`
  );
  requestUrl.searchParams.set("url", returnUrl);

  const response = await fetch(requestUrl, {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      token,
    },
    body: JSON.stringify({
      shippingAddress: {
        details: shippingAddress.details,
        phone: shippingAddress.phone,
        city: shippingAddress.city,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }

  let data: unknown;

  try {
    data = await response.json();
  } catch {
    throw new Error("Online checkout returned an invalid response.");
  }

  if (!isRecord(data) || data.status !== "success" || !isRecord(data.session)) {
    throw new Error("Online checkout returned an unexpected response.");
  }

  const { url, success_url, cancel_url } = data.session;

  if (
    !isHttpUrl(url) ||
    !isHttpUrl(success_url) ||
    !isHttpUrl(cancel_url)
  ) {
    throw new Error("Online checkout did not return valid redirect URLs.");
  }

  const checkoutUrl = new URL(url);
  if (checkoutUrl.protocol !== "https:" || checkoutUrl.hostname !== "checkout.stripe.com") {
    throw new Error("Online checkout returned an invalid Stripe URL.");
  }

  return { url, success_url, cancel_url };
}

export async function getUserOrders({
  token,
  userId,
}: GetUserOrdersInput): Promise<UserOrder[]> {
  if (!token) {
    throw new Error("Authentication is required.");
  }

  if (!userId) {
    throw new Error("User ID is unavailable.");
  }

  const response = await fetch(
    `${USER_ORDERS_API_URL}/user/${encodeURIComponent(userId)}`,
    {
      method: "GET",
      cache: "no-store",
      headers: {
        token,
      },
    }
  );

  const responseText = await response.text();
  let data: unknown = null;

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      if (response.ok) {
        throw new Error("Orders API returned an invalid response.");
      }
    }
  }

  if (!response.ok) {
    throw new Error(getErrorMessage(responseText, response.status));
  }

  if (!Array.isArray(data)) {
    throw new Error("Orders API returned an unexpected response.");
  }

  return data as UserOrder[];
}

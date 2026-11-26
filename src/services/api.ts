
const BASE_URL = "https://ecommerce.routemisr.com/api/v1";

interface ApiErrorDetails {
  status?: number | null;
  url: string;
  method?: string;
}

export class ApiError extends Error {
  readonly status: number | null;
  readonly url: string;
  readonly method: string;

  constructor(message: string, details: ApiErrorDetails) {
    super(message);
    this.name = "ApiError";
    this.status = details.status ?? null;
    this.url = details.url;
    this.method = details.method ?? "GET";
  }
}

function extractMessage(data: unknown, fallback: string) {
  if (
    data &&
    typeof data === "object" &&
    "message" in data &&
    typeof (data as { message?: unknown }).message === "string"
  ) {
    return (data as { message: string }).message;
  }

  return fallback;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;
  const method = (options.method ?? "GET").toUpperCase();

  let response: Response;

  try {
    response = await fetch(url, {
      ...options,
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError(
      "Unable to reach the server. Please check your connection and try again.",
      { status: null, url, method }
    );
  }

  let data: unknown = null;

  try {
    data = await response.json();
  } catch {
    if (response.ok) {
      throw new ApiError("The server returned an invalid response.", {
        status: response.status,
        url,
        method,
      });
    }
  }

  if (!response.ok) {
    throw new ApiError(extractMessage(data, `API Error: ${response.status}`), {
      status: response.status,
      url,
      method,
    });
  }

  return data as T;
}

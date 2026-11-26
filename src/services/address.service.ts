import { ApiError, apiRequest } from "./api";
import type {
  Address,
  AddressCreatePayload,
  AddressCreateResponse,
  AddressListResponse,
} from "@/types/address";

const CREATE_TIMEOUT_MS = 20_000;
const DELETE_TIMEOUT_MS = 20_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isAddress(value: unknown): value is Address {
  return (
    isRecord(value) &&
    typeof value._id === "string" &&
    value._id.length > 0 &&
    typeof value.city === "string" &&
    typeof value.details === "string" &&
    typeof value.name === "string" &&
    typeof value.phone === "string"
  );
}

function isAddressArray(value: unknown): value is Address[] {
  return Array.isArray(value) && value.every(isAddress);
}

function parseAddressListResponse(value: unknown): AddressListResponse {
  if (
    !isRecord(value) ||
    typeof value.results !== "number" ||
    typeof value.status !== "string" ||
    !isAddressArray(value.data)
  ) {
    throw new Error(
      "The address list response was not in the expected format.",
    );
  }

  return {
    results: value.results,
    status: value.status,
    data: value.data,
  };
}

function parseAddressCreateResponse(value: unknown): AddressCreateResponse {
  if (
    !isRecord(value) ||
    !isAddressArray(value.data) ||
    value.data.length === 0 ||
    typeof value.message !== "string" ||
    typeof value.status !== "string"
  ) {
    throw new Error(
      "The address creation response was not in the expected format.",
    );
  }

  return {
    data: value.data,
    message: value.message,
    status: value.status,
  };
}

export async function getAddresses(
  token: string,
): Promise<AddressListResponse> {
  const response = await apiRequest<unknown>("/addresses", {
    headers: { token },
  });

  return parseAddressListResponse(response);
}

export async function createAddress(
  token: string,
  payload: AddressCreatePayload,
): Promise<AddressCreateResponse> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), CREATE_TIMEOUT_MS);

  try {
    const response = await apiRequest<unknown>("/addresses", {
      method: "POST",
      headers: { token },
      body: JSON.stringify({
        name: payload.name,
        details: payload.details,
        phone: payload.phone,
        city: payload.city,
      }),
      signal: controller.signal,
    });

    return parseAddressCreateResponse(response);
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error(
        "The request timed out before the address was confirmed. Please check your saved addresses before trying again.",
      );
    }

    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function deleteAddress(
  token: string,
  id: string,
): Promise<void> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), DELETE_TIMEOUT_MS);

  try {
    await apiRequest<unknown>(`/addresses/${id}`, {
      method: "DELETE",
      headers: { token },
      signal: controller.signal,
    });
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error(
        "The request timed out before deletion was confirmed. Please check your saved addresses before trying again.",
      );
    }

    // A 200 with an empty body is still a confirmed DELETE.
    if (error instanceof ApiError && error.status === 200) {
      return;
    }

    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

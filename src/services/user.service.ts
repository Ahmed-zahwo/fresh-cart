
import { apiRequest } from "./api";
import type {
  ChangePasswordPayload,
  ProfileUpdatePayload,
  ProfileUser,
} from "@/types/user";

type GetMeResponse = {
  data?: {
    _id?: unknown;
    name?: unknown;
    email?: unknown;
    phone?: unknown;
    role?: unknown;
  };
};

function toText(value: unknown) {
  return typeof value === "string" ? value : "";
}

export async function getMe(token: string): Promise<ProfileUser> {
  const response = await apiRequest<GetMeResponse>("/users/getMe", {
    headers: { token },
  });

  const data = response?.data ?? {};

  return {
    _id: toText(data._id),
    name: toText(data.name),
    email: toText(data.email),
    phone: toText(data.phone),
    role: toText(data.role),
  };
}

export async function updateMe(token: string, payload: ProfileUpdatePayload) {
  await apiRequest<unknown>("/users/updateMe", {
    method: "PUT",
    headers: { token },
    body: JSON.stringify(payload),
  });
}

export async function changeMyPassword(
  token: string,
  payload: ChangePasswordPayload
) {
  await apiRequest<unknown>("/users/changeMyPassword", {
    method: "PUT",
    headers: { token },
    body: JSON.stringify(payload),
  });
}

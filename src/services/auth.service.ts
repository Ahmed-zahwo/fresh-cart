
import { apiRequest } from "./api";
import type {
  SignupPayload,
  LoginPayload,
  AuthResponse,
} from "@/types/auth";

export function signup(data: SignupPayload) {
  return apiRequest<unknown>("/auth/signup", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function signin(data: LoginPayload) {
  return apiRequest<AuthResponse>("/auth/signin", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function forgotPassword(data: { email: string }) {
  return apiRequest<unknown>("/auth/forgotPasswords", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function verifyResetCode(data: { resetCode: string }) {
  return apiRequest<unknown>("/auth/verifyResetCode", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function resetPassword(data: { email: string; newPassword: string }) {
  return apiRequest<unknown>("/auth/resetPassword", {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

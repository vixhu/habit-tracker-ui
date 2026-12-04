import { api } from "@/lib/api";
import type { TokenPair } from "@/lib/api/types";

export async function login(username: string, password: string) {
  return api<TokenPair>("/auth/login", {
    method: "POST",
    auth: false,
    body: JSON.stringify({ username, password }),
  });
}

export async function register(body: {
  username: string;
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  timezone?: string;
}) {
  return api<{ status: string; message: string }>("/auth/register", {
    method: "POST",
    auth: false,
    body: JSON.stringify(body),
  });
}

export async function logout() {
  return api("/auth/logout", { method: "POST" });
}

export async function requestPasswordReset(email: string) {
  return api<{ status: string; reset_token?: string }>("/auth/password-reset/request", {
    method: "POST",
    auth: false,
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword(resetToken: string, newPassword: string) {
  return api("/auth/password-reset/confirm", {
    method: "POST",
    auth: false,
    headers: { Authorization: `Bearer ${resetToken}` },
    body: JSON.stringify({ new_password: newPassword }),
  });
}

export async function verifyEmailConfirm(verificationCode: string) {
  return api("/auth/email-verification/confirm", {
    method: "POST",
    body: JSON.stringify({ verification_code: verificationCode }),
  });
}

export async function verifyEmailSend() {
  return api("/auth/email-verification/send", { method: "POST" });
}

export async function verifyEmailResend() {
  return api("/auth/email-verification/resend", { method: "POST" });
}

export type UserMe = {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  timezone: string;
  is_email_verified: boolean | null;
};

export async function getMe() {
  return api<UserMe>("/auth/me");
}

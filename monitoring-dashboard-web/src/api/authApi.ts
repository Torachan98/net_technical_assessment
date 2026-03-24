import { apiFetch } from "@/api/client";
import type { LoginResponse } from "@/api/types";

function normalizeLoginResponse(raw: LoginResponse & { Token?: string; Username?: string; ExpiresAt?: string }): LoginResponse {
  const token = raw.token ?? raw.Token;
  const uname = raw.username ?? raw.Username;
  const expiresAt = raw.expiresAt ?? raw.ExpiresAt;
  if (!token || !uname) throw new Error("Invalid login response");
  return {
    token,
    username: uname,
    expiresAt: typeof expiresAt === "string" ? expiresAt : String(expiresAt ?? ""),
  };
}

export async function loginRequest(username: string, password: string): Promise<LoginResponse> {
  const raw = await apiFetch<LoginResponse & { Token?: string; Username?: string; ExpiresAt?: string }>(
    "/api/auth/login",
    {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }
  );
  return normalizeLoginResponse(raw);
}

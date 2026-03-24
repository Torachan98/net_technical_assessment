const KEY = "flexmonitor_token";
const USER_KEY = "flexmonitor_user";

export function getToken(): string | null {
  return localStorage.getItem(KEY);
}

export function setAuth(token: string, username: string): void {
  localStorage.setItem(KEY, token);
  localStorage.setItem(USER_KEY, username);
}

export function getUsername(): string | null {
  return localStorage.getItem(USER_KEY);
}

export function clearAuth(): void {
  localStorage.removeItem(KEY);
  localStorage.removeItem(USER_KEY);
}

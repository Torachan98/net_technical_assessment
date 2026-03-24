import { useCallback, useMemo, useState, type ReactNode } from "react";
import { loginRequest } from "@/api/authApi";
import { ApiError } from "@/api/client";
import { AuthContext } from "@/context/auth-context";
import { clearAuth, getToken, getUsername, setAuth } from "@/lib/authStorage";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => getToken());
  const [username, setUsername] = useState<string | null>(() => getUsername());

  const login = useCallback(async (u: string, p: string) => {
    try {
      const res = await loginRequest(u, p);
      setAuth(res.token, res.username);
      setToken(res.token);
      setUsername(res.username);
    } catch (e) {
      if (e instanceof ApiError) throw e;
      throw new Error("Login failed");
    }
  }, []);

  const logout = useCallback(() => {
    clearAuth();
    setToken(null);
    setUsername(null);
  }, []);

  const value = useMemo(
    () => ({ token, username, login, logout }),
    [token, username, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

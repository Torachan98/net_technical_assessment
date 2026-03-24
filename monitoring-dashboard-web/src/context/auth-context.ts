import { createContext } from "react";

export type AuthState = {
  token: string | null;
  username: string | null;
  login: (u: string, p: string) => Promise<void>;
  logout: () => void;
};

export const AuthContext = createContext<AuthState | null>(null);

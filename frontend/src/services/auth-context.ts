import { createContext, useContext } from "react";

export type Role = "BUYER" | "SELLER" | "ADMIN";
export type User = { id: string; name: string; email: string; role: Role };

type Auth = {
  user: User | null;
  loading: boolean;
  error: string;
  setUser: (user: User | null) => void;
};

export const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("AuthProvider is missing");
  return auth;
}

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { isAdminUser, login as authLogin, logout as authLogout, watchAuth } from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(
    () =>
      watchAuth((u) => {
        setUser(u);
        setLoading(false);
      }),
    []
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      isAdmin: isAdminUser(user),
      login: async (email, password) => setUser(await authLogin(email, password)),
      logout: async () => {
        await authLogout();
        setUser(null);
      },
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

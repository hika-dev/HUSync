import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ApiError } from "../api/client";
import { getMe } from "../api/users";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");

  const refreshUser = useCallback(async (signal) => {
    setStatus("loading");
    try {
      const currentUser = await getMe({ signal });
      if (signal?.aborted) return;
      setUser(currentUser);
      setStatus("authenticated");
    } catch (error) {
      if (signal?.aborted) return;
      setUser(null);
      setStatus(error instanceof ApiError && error.status === 401 ? "anonymous" : "error");
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void refreshUser(controller.signal);
    return () => controller.abort();
  }, [refreshUser]);

  return <AuthContext.Provider value={{ user, status, refreshUser }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

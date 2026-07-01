import React, { createContext, useContext, useEffect, useState } from "react";
import api from "@/lib/api";

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("sangrah_user");
    return raw ? JSON.parse(raw) : null;
  });
  const [role, setRole] = useState(() => localStorage.getItem("sangrah_role") || null);

  useEffect(() => {
    if (user) localStorage.setItem("sangrah_user", JSON.stringify(user));
  }, [user]);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("sangrah_token", data.token);
    localStorage.setItem("sangrah_user", JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("sangrah_token");
    localStorage.removeItem("sangrah_user");
    localStorage.removeItem("sangrah_role");
    setUser(null);
    setRole(null);
  };

  const chooseRole = (r) => {
    localStorage.setItem("sangrah_role", r);
    setRole(r);
  };

  return (
    <AuthCtx.Provider value={{ user, role, login, logout, chooseRole, setUser }}>
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);

import { createContext, useContext, useState } from "react";
import { api, session } from "./api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => session.get()?.user ?? null);

  const start = ({ user, accessToken, refreshToken }) => {
    session.set({ user, accessToken, refreshToken });
    setUser(user);
  };

  const login = async (email, password) => {
    const { data } = await api("/auth/login", { method: "POST", body: { email, password }, auth: false });
    start(data);
  };

  const register = async (fields) => {
    const { data } = await api("/auth/register", { method: "POST", body: fields, auth: false });
    start(data);
  };

  const updateUser = (patch) => {
    const s = session.get();
    const next = { ...s.user, ...patch };
    session.set({ ...s, user: next });
    setUser(next);
  };

  const logout = async () => {
    const s = session.get();
    try { await api("/auth/logout", { method: "POST", body: { refreshToken: s?.refreshToken } }); } catch { /* already invalid */ }
    session.clear();
    setUser(null);
  };

  return <AuthContext value={{ user, login, register, logout, updateUser }}>{children}</AuthContext>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

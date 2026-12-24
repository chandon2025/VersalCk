import { createContext, useContext, useEffect, useState } from 'react';
import * as auth from '../services/authService';
const Ctx = createContext();
export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('token'));
  useEffect(() => {
    if (localStorage.getItem('token')) auth.me().then((r) => setUser(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);
  const signIn = async (fn, data) => {
    const r = await fn(data);
    localStorage.setItem('token', r.data.token);
    setUser(r.data.user);
  };
  const signOut = async () => {
    await auth.logout().catch(() => {});
    localStorage.removeItem('token');
    setUser(null);
  };
  return <Ctx.Provider value={{ user, setUser, loading, signIn, signOut }}>{children}</Ctx.Provider>;
}

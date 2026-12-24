import { createContext, useContext, useEffect, useState } from 'react';
const Ctx = createContext();
export const useTheme = () => useContext(Ctx);
export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(localStorage.getItem('theme') === 'dark');
  const [currency, setCurrency] = useState(localStorage.getItem('currency') || 'BDT');
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
    localStorage.setItem('currency', currency);
  }, [dark, currency]);
  const money = (n = 0) => new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(n);
  return <Ctx.Provider value={{ dark, setDark, currency, setCurrency, money }}>{children}</Ctx.Provider>;
}

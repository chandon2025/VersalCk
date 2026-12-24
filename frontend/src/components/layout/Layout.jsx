import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Receipt, Wallet, Target, ChartColumn, Settings, LogOut, Moon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
const links = [['/', 'Dashboard', LayoutDashboard], ['/expenses', 'Expenses', Receipt], ['/income', 'Income', Wallet],
  ['/budgets', 'Budgets', Target], ['/reports', 'Reports', ChartColumn], ['/settings', 'Settings', Settings]];
export default function Layout() {
  const { signOut } = useAuth();
  const { dark, setDark } = useTheme();
  return (
    <div className="md:flex">
      <nav className="flex gap-1 overflow-x-auto border-b border-slate-200 p-3 md:sticky md:top-0 md:h-screen md:w-56 md:shrink-0 md:flex-col md:border-r md:border-b-0 dark:border-slate-800">
        {links.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end className={({ isActive }) => `flex items-center gap-2 rounded-lg px-3 py-2 ${isActive ? 'bg-teal-700 text-white' : 'hover:bg-teal-500/10'}`}>
            <Icon size={18} />{label}
          </NavLink>
        ))}
        <button className="flex items-center gap-2 px-3 py-2 md:mt-auto" onClick={() => setDark(!dark)}><Moon size={18} />Theme</button>
        <button className="flex items-center gap-2 px-3 py-2" onClick={signOut}><LogOut size={18} />Logout</button>
      </nav>
      <main className="mx-auto w-full min-w-0 max-w-6xl p-4 md:p-8"><Outlet /></main>
    </div>
  );
}

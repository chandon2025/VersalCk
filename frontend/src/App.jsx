import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';
import { Login, Register, Forgot } from './pages/Login';
import Dashboard from './pages/Dashboard';
import { Expenses, Income } from './pages/Expenses';
import Budgets from './pages/Budgets';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-8">Loading...</p>;
  const guest = (page) => (user ? <Navigate to="/" replace /> : page);
  return (
    <Routes>
      <Route path="/login" element={guest(<Login />)} />
      <Route path="/register" element={guest(<Register />)} />
      <Route path="/forgot-password" element={<Forgot />} />
      <Route element={user ? <Layout /> : <Navigate to="/login" replace />}>
        <Route index element={<Dashboard />} />
        <Route path="expenses" element={<Expenses />} />
        <Route path="income" element={<Income />} />
        <Route path="budgets" element={<Budgets />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

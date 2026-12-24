import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { updateProfile } from '../services/authService';
import { Form } from '../components/common/ui';
export default function Settings() {
  const { user, setUser, signOut } = useAuth();
  const { dark, setDark, currency, setCurrency } = useTheme();
  const save = async (d) => { const r = await updateProfile(d); setUser(r.data); toast.success('Profile saved'); };
  return (
    <div className="max-w-lg space-y-4">
      <h1 className="text-2xl font-extrabold">Settings</h1>
      <div className="card space-y-2"><p>{user.email}</p><Form fields={[{ name: 'name', label: 'Name' }]} initial={user} submit={save} /></div>
      <label className="card block">Currency (display only)
        <select className="input" value={currency} onChange={(e) => setCurrency(e.target.value)}>{['BDT', 'USD', 'EUR', 'GBP', 'INR'].map((c) => <option key={c}>{c}</option>)}</select></label>
      <p className="card">Change password is not available yet. The server has no endpoint for it.</p>
      <div className="flex gap-2"><button className="ghost" onClick={() => setDark(!dark)}>{dark ? 'Use light mode' : 'Use dark mode'}</button><button className="btn" onClick={signOut}>Log out</button></div>
    </div>
  );
}

import { useState } from 'react';
import api from '../services/api';
import useFetch from '../hooks/useFetch';
import { useTheme } from '../context/ThemeContext';
import { Status } from '../components/common/ui';
import { Compare, Trend, Categories } from '../components/dashboard/Charts';
export default function Reports() {
  const { money } = useTheme();
  const [mode, setMode] = useState('monthly');
  const [q, setQ] = useState({ month: new Date().getMonth() + 1, year: new Date().getFullYear(), startDate: '', endDate: '' });
  const params = mode === 'monthly' ? q : { ...q, month: '' };
  const { data, loading, error, reload } = useFetch(() => api.get(`/reports/${mode}`, { params }), [mode, q]);
  const input = (name, type = 'number') => <input className="input" type={type} aria-label={name} value={q[name]} onChange={(e) => setQ({ ...q, [name]: e.target.value })} />;
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Reports</h1>
      <div className="grid gap-2 sm:grid-cols-5">
        <select className="input" value={mode} onChange={(e) => setMode(e.target.value)}><option value="monthly">Monthly</option><option value="yearly">Yearly</option></select>
        {mode === 'monthly' && input('month')}{input('year')}{input('startDate', 'date')}{input('endDate', 'date')}
      </div>
      <Status loading={loading} error={error} reload={reload} />
      {data && !loading && !error && <>
        <p className="card">Income {money(data.totals.income)}, expenses {money(data.totals.expense)}, savings {money(data.totals.savings)}</p>
        <div className="grid gap-4 lg:grid-cols-2"><Compare data={data.trends} /><Trend data={data.trends} /><Categories data={data.categories} /></div>
      </>}
    </div>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import expenses from '../services/expenseService';
import incomes from '../services/incomeService';
import useFetch from '../hooks/useFetch';
import { useTheme } from '../context/ThemeContext';
import { Status, Modal, Form } from '../components/common/ui';
import { fieldsFor } from '../components/common/Records';
import { Compare, Trend, Categories } from '../components/dashboard/Charts';
import { day } from '../utils/format';

export default function Dashboard() {
  const { money } = useTheme();
  const [adding, setAdding] = useState(null);
  const now = new Date();
  const { data, loading, error, reload } = useFetch(() => api.get('/dashboard/summary'));
  const budgets = useFetch(() => api.get('/budgets', { params: { month: now.getUTCMonth() + 1, year: now.getUTCFullYear() } }));
  if (!data) return <Status loading={loading} error={error} reload={reload} />;
  const save = async (values) => {
    await (adding === 'expense' ? expenses : incomes).save(values);
    toast.success('Added'); setAdding(null); reload(); budgets.reload();
  };
  const cards = [['Total income', data.totalIncome], ['Total expenses', data.totalExpenses], ['Available balance', data.currentBalance], ['Monthly savings', data.monthlySavings]];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2"><h1 className="mr-auto text-2xl font-extrabold">Dashboard</h1>
        <button className="btn" onClick={() => setAdding('expense')}>Add expense</button>
        <button className="ghost" onClick={() => setAdding('income')}>Add income</button></div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value]) => <div key={label} className="card"><p className="text-sm text-slate-500">{label}</p><p className="text-2xl font-extrabold">{money(value)}</p></div>)}
      </div>
      <div className="grid gap-4 lg:grid-cols-2"><Compare data={data.incomeVsExpense} /><Categories data={data.categorySummary} /><Trend data={data.incomeVsExpense} />
        <div className="card"><h2 className="mb-3 font-bold">Budgets this month</h2>
          <Status loading={budgets.loading} error={budgets.error} reload={budgets.reload} empty={!budgets.data?.length && <Link to="/budgets">Set your first budget</Link>} />
          {budgets.data?.map((b) => <div key={b._id} className="mb-3"><p className="flex justify-between text-sm"><span>{b.category}</span><span>{money(b.used)} of {money(b.amount)}</span></p>
            <progress className="w-full accent-teal-600" max={b.amount || 1} value={b.used} /></div>)}
        </div>
      </div>
      <div className="card"><h2 className="mb-2 font-bold">Recent transactions</h2>
        {!data.recentTransactions.length && <p className="text-slate-500">No transactions yet.</p>}
        {data.recentTransactions.map((t) => <p key={t._id} className="flex justify-between py-2"><span>{t.title} <small className="text-slate-500">{day(t.date)}</small></span>
          <b className={t.kind === 'income' ? 'text-teal-600' : 'text-rose-600'}>{t.kind === 'income' ? '+' : '-'}{money(t.amount)}</b></p>)}
      </div>
      {adding && <Modal title={`Add ${adding}`} onClose={() => setAdding(null)}><Form fields={fieldsFor(adding)} submit={save} /></Modal>}
    </div>
  );
}

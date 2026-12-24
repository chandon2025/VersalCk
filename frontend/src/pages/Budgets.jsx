import { useState } from 'react';
import toast from 'react-hot-toast';
import crud from '../services/crud';
import useFetch from '../hooks/useFetch';
import { useTheme } from '../context/ThemeContext';
import { Status, Modal, Form } from '../components/common/ui';
const service = crud('/budgets');
const fields = [
  { name: 'category', label: 'Category (All = whole month)', value: 'All' },
  { name: 'amount', label: 'Budget amount', type: 'number' },
  { name: 'month', label: 'Month (1-12)', type: 'number', value: new Date().getMonth() + 1 },
  { name: 'year', label: 'Year', type: 'number', value: new Date().getFullYear() },
];
export default function Budgets() {
  const { money } = useTheme();
  const [edit, setEdit] = useState(null);
  const { data = [], loading, error, reload } = useFetch(() => service.list());
  const save = async (v) => { await service.save(v, edit._id); toast.success('Saved'); setEdit(null); reload(); };
  const remove = async (b) => {
    if (!window.confirm(`Delete the ${b.category} budget?`)) return;
    try { await service.remove(b._id); toast.success('Deleted'); reload(); } catch (e) { toast.error(e.message); }
  };
  return (
    <div className="space-y-4">
      <div className="flex justify-between"><h1 className="text-2xl font-extrabold">Budgets</h1><button className="btn" onClick={() => setEdit({})}>Set budget</button></div>
      <Status loading={loading} error={error} reload={reload} empty={!data.length && 'No budgets yet.'} />
      <div className="grid gap-3 md:grid-cols-2">
        {data.map((b) => <div key={b._id} className="card space-y-2">
          <b>{b.category}, {b.month}/{b.year}</b>
          <progress className="w-full accent-teal-600" max={b.amount || 1} value={b.used} />
          <p>Used {money(b.used)} of {money(b.amount)}. Remaining {money(b.remaining)}</p>
          {b.warning && <p className="font-semibold text-amber-600">{b.warning}</p>}
          <div className="flex gap-2"><button className="ghost" onClick={() => setEdit(b)}>Edit</button><button className="ghost" onClick={() => remove(b)}>Delete</button></div>
        </div>)}
      </div>
      {edit && <Modal title="Budget" onClose={() => setEdit(null)}><Form fields={fields} initial={edit} submit={save} /></Modal>}
    </div>
  );
}

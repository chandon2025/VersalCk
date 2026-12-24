import { useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Eye } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import { useTheme } from '../../context/ThemeContext';
import { Status, Modal, Form } from './ui';
import { today, day } from '../../utils/format';

export const fieldsFor = (kind) => [
  { name: 'title', label: 'Title' },
  { name: 'amount', label: 'Amount', type: 'number' },
  ...(kind === 'expense'
    ? [{ name: 'category', label: 'Category' }, { name: 'paymentMethod', label: 'Payment method', options: ['Cash', 'Card', 'Bank', 'Mobile banking'], value: 'Cash' }]
    : [{ name: 'source', label: 'Source' }, { name: 'type', label: 'Income type', options: ['monthly', 'daily'], value: 'monthly' }]),
  { name: 'description', label: 'Description', optional: true },
  { name: 'date', label: 'Date', type: 'date', value: today() },
];

export default function Records({ kind, service }) {
  const { money } = useTheme();
  const group = kind === 'expense' ? 'category' : 'source';
  const [q, setQ] = useState({ page: 1, search: '', [group]: '', startDate: '', endDate: '', sort: 'newest', ...(kind === 'income' && { type: '' }) });
  const [modal, setModal] = useState(null);
  const { data = [], res, loading, error, reload } = useFetch(() => service.list(q), [q]);
  const filter = (key) => ({ className: 'input', value: q[key], onChange: (e) => setQ({ ...q, page: 1, [key]: e.target.value }) });
  const pages = res?.pagination.pages || 1;

  const remove = async (item) => {
    if (!window.confirm(`Delete "${item.title}"? This cannot be undone.`)) return;
    try {
      await service.remove(item._id);
      toast.success('Deleted');
      if (data.length === 1 && q.page > 1) setQ({ ...q, page: q.page - 1 }); else reload();
    } catch (e) { toast.error(e.message); }
  };
  const save = async (values) => {
    await service.save(values, modal.item?._id);
    toast.success('Saved'); setModal(null); reload();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <h1 className="text-2xl font-extrabold">{kind === 'expense' ? 'Expenses' : 'Income'}</h1>
        <button className="btn" onClick={() => setModal({})}><Plus size={18} />Add {kind}</button>
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <input {...filter('search')} placeholder="Search" />
        <input {...filter(group)} placeholder={`Exact ${group}`} />
        <select {...filter('sort')}>{['newest', 'oldest', 'highest', 'lowest'].map((s) => <option key={s}>{s}</option>)}</select>
        <input {...filter('startDate')} type="date" aria-label="From date" />
        <input {...filter('endDate')} type="date" aria-label="To date" />
        {kind === 'income' && <select {...filter('type')}><option value="">All types</option><option>daily</option><option>monthly</option></select>}
      </div>
      <div className="card">
        <Status loading={loading} error={error} reload={reload} empty={!data.length && `No ${kind} records found. Add one or change the filters.`} />
        {!loading && !error && data.map((i) => (
          <div key={i._id} className="flex items-center gap-3 border-b border-slate-100 py-3 last:border-0 dark:border-slate-800">
            <div className="min-w-0 flex-1"><p className="truncate font-semibold">{i.title}</p><p className="text-sm text-slate-500">{i[group]}, {day(i.date)}</p></div>
            <b>{money(i.amount)}</b>
            <button aria-label="View" onClick={() => setModal({ view: i })}><Eye size={18} /></button>
            <button aria-label="Edit" onClick={() => setModal({ item: { ...i, date: day(i.date) } })}><Pencil size={18} /></button>
            <button aria-label="Delete" className="text-red-500" onClick={() => remove(i)}><Trash2 size={18} /></button>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-end gap-3">
        <button className="ghost" disabled={q.page <= 1} onClick={() => setQ({ ...q, page: q.page - 1 })}>Previous</button>
        <span>{q.page} / {pages}</span>
        <button className="ghost" disabled={q.page >= pages} onClick={() => setQ({ ...q, page: q.page + 1 })}>Next</button>
      </div>
      {modal && (
        <Modal title={modal.view ? 'Details' : `${modal.item ? 'Edit' : 'Add'} ${kind}`} onClose={() => setModal(null)}>
          {modal.view
            ? fieldsFor(kind).map((f) => <p key={f.name} className="py-1"><b>{f.label}: </b>{f.name === 'date' ? day(modal.view.date) : modal.view[f.name] || 'None'}</p>)
            : <Form fields={fieldsFor(kind)} initial={modal.item} submit={save} />}
        </Modal>
      )}
    </div>
  );
}

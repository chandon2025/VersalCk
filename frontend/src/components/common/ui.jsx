import { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

export const Status = ({ loading, error, empty, reload }) =>
  error ? <p className="py-6 text-red-500">{error} <button className="underline" onClick={reload}>Try again</button></p>
  : loading ? <p className="py-6 text-slate-500">Loading...</p>
  : empty ? <p className="py-6 text-slate-500">{empty}</p> : null;

export const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-20 grid place-items-center bg-black/50 p-4">
    <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card max-h-full w-full max-w-md overflow-y-auto">
      <div className="mb-4 flex justify-between"><h2 className="text-lg font-bold">{title}</h2><button onClick={onClose}>Close</button></div>
      {children}
    </motion.div>
  </div>
);

// fields: { name, label, type, options, optional }
export function Form({ fields, initial = {}, submit, label = 'Save' }) {
  const [v, setV] = useState(() => Object.fromEntries(fields.map((f) => [f.name, initial[f.name] ?? f.value ?? ''])));
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const onSubmit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    const data = { ...v };
    fields.forEach((f) => { if (f.type === 'number') data[f.name] = Number(data[f.name]); });
    try { await submit(data); } catch (err) { setError(err.message); toast.error(err.message); }
    setBusy(false);
  };
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {fields.map((f) => {
        const props = { className: 'input', value: v[f.name], required: !f.optional,
          onChange: (e) => setV({ ...v, [f.name]: e.target.value }) };
        return (
          <label key={f.name} className="block text-sm font-semibold">{f.label}
            {f.options ? <select {...props}>{f.options.map((o) => <option key={o}>{o}</option>)}</select>
              : <input {...props} type={f.type === 'password' && show ? 'text' : f.type || 'text'}
                  step={f.type === 'number' ? 'any' : undefined} min={f.type === 'number' ? 0.01 : undefined}
                  minLength={f.min} maxLength={f.name === 'password' ? 72 : undefined} />}
            {f.type === 'password' && <button type="button" className="text-teal-600" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'} password</button>}
          </label>
        );
      })}
      {error && <p className="text-sm text-red-500">{error}</p>}
      <button className="btn w-full" disabled={busy}>{busy ? 'Please wait...' : label}</button>
    </form>
  );
}

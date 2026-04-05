import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { addInventory } from '../api/inventory';
import { getSets } from '../api/sets';
import PageWrapper from '../components/layout/PageWrapper';

const TYPES = ['BOX', 'TIN', 'PACK', 'BUNDLE', 'OTHER'];

export default function AddInventory() {
  const [form, setForm] = useState({ type: 'BOX', name: '', setId: '', quantity: 1, purchasePrice: '', askingPrice: '', notes: '' });
  const [images, setImages] = useState([]);
  const [sets, setSets] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    getSets().then((res) => setSets(res.data.sets));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v !== '') fd.append(k, v); });
      images.forEach((img) => fd.append('images', img));
      await addInventory(fd);
      navigate('/inventory');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add item');
      setSubmitting(false);
    }
  }

  return (
    <PageWrapper title="Add Inventory Item">
      <form onSubmit={handleSubmit} className="max-w-lg bg-slate-800 border border-slate-700 rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Type *</label>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
              {TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Quantity</label>
            <input type="number" min="1" value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Name *</label>
          <input type="text" required placeholder="e.g. Scarlet & Violet Booster Box" value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Set (optional)</label>
          <select value={form.setId} onChange={(e) => setForm({ ...form, setId: e.target.value })}
            className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
            <option value="">— No set —</option>
            {sets.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Purchase Price</label>
            <input type="number" step="0.01" placeholder="$0.00" value={form.purchasePrice}
              onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })}
              className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Asking Price</label>
            <input type="number" step="0.01" placeholder="$0.00" value={form.askingPrice}
              onChange={(e) => setForm({ ...form, askingPrice: e.target.value })}
              className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Notes</label>
          <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 resize-none" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Photos (up to 6)</label>
          <input type="file" multiple accept="image/*" onChange={(e) => setImages(Array.from(e.target.files))}
            className="w-full text-sm text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-700 file:text-slate-200 hover:file:bg-slate-600" />
        </div>
        <button type="submit" disabled={submitting}
          className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium rounded-lg transition-colors">
          {submitting ? 'Adding...' : 'Add to Inventory'}
        </button>
      </form>
    </PageWrapper>
  );
}

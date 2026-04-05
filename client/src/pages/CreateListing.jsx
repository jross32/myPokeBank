import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchCards } from '../api/cards';
import { createListing } from '../api/listings';
import Spinner from '../components/ui/Spinner';
import PriceTag from '../components/ui/PriceTag';
import PageWrapper from '../components/layout/PageWrapper';

const CONDITIONS = ['NM', 'LP', 'MP', 'HP', 'DMG'];

export default function CreateListing() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState(null);
  const [images, setImages] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', askingPrice: '', condition: 'NM' });
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  async function handleSearch(e) {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setSelected(null);
    try {
      const res = await searchCards(query);
      setResults(res.data.cards);
    } finally {
      setSearching(false);
    }
  }

  function handleSelectCard(card) {
    setSelected(card);
    setForm((f) => ({ ...f, title: card.name, askingPrice: card.marketPrice?.toFixed(2) || '' }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      if (selected) fd.append('cardId', selected.id);
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('askingPrice', form.askingPrice);
      fd.append('condition', form.condition);
      images.forEach((img) => fd.append('images', img));
      await createListing(fd);
      navigate('/marketplace/my');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create listing');
      setSubmitting(false);
    }
  }

  return (
    <PageWrapper title="Create Listing">
      <div className="max-w-2xl">
        {/* Card search */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 mb-4">
          <h2 className="text-sm font-semibold text-slate-300 mb-3">Link a Card (optional)</h2>
          <form onSubmit={handleSearch} className="flex gap-2 mb-3">
            <input type="text" placeholder="Search card..." value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 bg-slate-900 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
            <button type="submit" disabled={searching}
              className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm rounded-lg">
              {searching ? <Spinner size="sm" /> : 'Search'}
            </button>
          </form>
          {results.length > 0 && (
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {results.map((card) => (
                <div key={card.id} onClick={() => handleSelectCard(card)}
                  className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer border text-sm transition-all
                    ${selected?.id === card.id ? 'border-indigo-500 bg-indigo-900/20' : 'border-slate-700 hover:border-slate-500'}`}>
                  {card.imageUrlSmall && <img src={card.imageUrlSmall} alt="" className="w-8 rounded" />}
                  <span className="flex-1 text-slate-200 truncate">{card.name}</span>
                  <span className="text-slate-500 text-xs">{card.setName}</span>
                  <PriceTag price={card.marketPrice} size="sm" />
                </div>
              ))}
            </div>
          )}
          {selected && (
            <div className="flex items-center gap-2 mt-2 p-2 bg-indigo-900/20 border border-indigo-700 rounded-lg text-sm">
              {selected.imageUrlSmall && <img src={selected.imageUrlSmall} alt="" className="w-8 rounded" />}
              <span className="text-indigo-300 font-medium">{selected.name}</span>
              <button onClick={() => { setSelected(null); setResults([]); }} className="ml-auto text-slate-500 hover:text-red-400">×</button>
            </div>
          )}
        </div>

        {/* Listing form */}
        <form onSubmit={handleSubmit} className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Title *</label>
            <input type="text" required value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Description</label>
            <textarea rows={3} value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Asking Price ($) *</label>
              <input type="number" step="0.01" required value={form.askingPrice}
                onChange={(e) => setForm({ ...form, askingPrice: e.target.value })}
                className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Condition *</label>
              <select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}
                className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
                {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Photos (up to 8)</label>
            <input type="file" multiple accept="image/*" onChange={(e) => setImages(Array.from(e.target.files))}
              className="w-full text-sm text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-700 file:text-slate-200 hover:file:bg-slate-600" />
            {images.length > 0 && <p className="text-xs text-slate-500 mt-1">{images.length} file(s) selected</p>}
          </div>
          <button type="submit" disabled={submitting}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium rounded-lg transition-colors">
            {submitting ? 'Creating...' : 'Create Listing'}
          </button>
        </form>
      </div>
    </PageWrapper>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchCards } from '../api/cards';
import { addToCollection } from '../api/collection';
import Spinner from '../components/ui/Spinner';
import PriceTag from '../components/ui/PriceTag';
import PageWrapper from '../components/layout/PageWrapper';

const CONDITIONS = ['NM', 'LP', 'MP', 'HP', 'DMG'];

export default function AddToCollection() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ quantity: 1, condition: 'NM', purchasePrice: '' });
  const [adding, setAdding] = useState(false);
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

  async function handleAdd(e) {
    e.preventDefault();
    if (!selected) return;
    setAdding(true);
    try {
      await addToCollection({
        cardId: selected.id,
        quantity: parseInt(form.quantity),
        condition: form.condition,
        purchasePrice: form.purchasePrice ? parseFloat(form.purchasePrice) : undefined,
      });
      navigate('/collection');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add card');
      setAdding(false);
    }
  }

  return (
    <PageWrapper title="Add to Collection">
      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-3 mb-6">
        <input
          type="text" placeholder="Search for a card (e.g. Pikachu, Charizard)..." value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 bg-slate-800 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
        />
        <button type="submit" disabled={searching}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm rounded-lg transition-colors">
          {searching ? <Spinner size="sm" /> : 'Search'}
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Results */}
        <div>
          {results.length > 0 && (
            <>
              <p className="text-sm text-slate-400 mb-3">{results.length} results — click a card to select it</p>
              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                {results.map((card) => (
                  <div key={card.id} onClick={() => setSelected(card)}
                    className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer border transition-all
                      ${selected?.id === card.id ? 'border-indigo-500 bg-indigo-900/20' : 'border-slate-700 bg-slate-800 hover:border-slate-500'}`}>
                    {card.imageUrlSmall && <img src={card.imageUrlSmall} alt={card.name} className="w-10 rounded" />}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{card.name}</p>
                      <p className="text-xs text-slate-500">{card.setName} · #{card.number}</p>
                    </div>
                    <PriceTag price={card.marketPrice} size="sm" />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Add form */}
        {selected && (
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
            <div className="flex items-center gap-3 mb-4">
              {selected.imageUrlSmall && <img src={selected.imageUrlSmall} alt={selected.name} className="w-16 rounded-lg" />}
              <div>
                <p className="font-semibold text-white">{selected.name}</p>
                <p className="text-xs text-slate-400">{selected.setName} · #{selected.number}</p>
                <PriceTag price={selected.marketPrice} label="Market:" size="sm" />
              </div>
            </div>
            <form onSubmit={handleAdd} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Quantity</label>
                  <input type="number" min="1" value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Condition</label>
                  <select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
                    {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Purchase Price (optional)</label>
                <input type="number" step="0.01" placeholder="$0.00" value={form.purchasePrice}
                  onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
              </div>
              <button type="submit" disabled={adding}
                className="w-full py-2.5 bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-medium rounded-lg transition-colors">
                {adding ? 'Adding...' : 'Add to Collection'}
              </button>
            </form>
          </div>
        )}
      </div>
    </PageWrapper>
  );
}

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCollection, removeFromCollection } from '../api/collection';
import Spinner from '../components/ui/Spinner';
import Badge from '../components/ui/Badge';
import PriceTag from '../components/ui/PriceTag';
import PageWrapper from '../components/layout/PageWrapper';

const conditionColors = { NM: 'green', LP: 'blue', MP: 'yellow', HP: 'red', DMG: 'red' };

export default function Collection() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({ total: 0, estimatedValue: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  function fetchCollection() {
    setLoading(true);
    getCollection({ search: search || undefined })
      .then((res) => {
        setItems(res.data.items);
        setStats({ total: res.data.total, estimatedValue: res.data.estimatedValue });
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => { fetchCollection(); }, [search]);

  async function handleRemove(id) {
    if (!confirm('Remove this card from your collection?')) return;
    await removeFromCollection(id);
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  return (
    <PageWrapper
      title="My Collection"
      action={
        <Link to="/collection/add"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors">
          + Add Cards
        </Link>
      }
    >
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
          <p className="text-slate-400 text-xs">Total Cards</p>
          <p className="text-2xl font-bold text-white">{stats.total}</p>
        </div>
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
          <p className="text-slate-400 text-xs">Unique Cards</p>
          <p className="text-2xl font-bold text-white">{items.length}</p>
        </div>
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
          <p className="text-slate-400 text-xs">Est. Value</p>
          <p className="text-2xl font-bold text-green-400">${stats.estimatedValue?.toFixed(2)}</p>
        </div>
      </div>

      {/* Search */}
      <input
        type="text" placeholder="Search collection..." value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="bg-slate-800 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 w-full max-w-xs mb-4"
      />

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : items.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-slate-400 mb-4">Your collection is empty.</p>
          <Link to="/collection/add" className="text-indigo-400 hover:underline">Add your first card →</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {items.map((item) => (
            <div key={item.id} className="bg-slate-800 border border-slate-700 rounded-xl p-4 flex gap-3">
              {item.card.imageUrlSmall && (
                <Link to={`/cards/${item.card.id}`}>
                  <img src={item.card.imageUrlSmall} alt={item.card.name} className="w-14 rounded-lg object-cover" />
                </Link>
              )}
              <div className="flex-1 min-w-0">
                <Link to={`/cards/${item.card.id}`} className="text-sm font-semibold text-white hover:text-indigo-300 truncate block">
                  {item.card.name}
                </Link>
                <p className="text-xs text-slate-500">{item.card.set?.name} · #{item.card.number}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <Badge color={conditionColors[item.condition] || 'gray'}>{item.condition}</Badge>
                  <span className="text-xs text-slate-400">×{item.quantity}</span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <PriceTag price={item.card.marketPrice} size="sm" />
                  {item.purchasePrice && (
                    <span className="text-xs text-slate-500">paid ${item.purchasePrice.toFixed(2)}</span>
                  )}
                </div>
              </div>
              <button onClick={() => handleRemove(item.id)}
                className="text-slate-600 hover:text-red-400 transition-colors self-start">
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </PageWrapper>
  );
}

import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getSet } from '../api/sets';
import { addToCollection } from '../api/collection';
import CardTile from '../components/cards/CardTile';
import Spinner from '../components/ui/Spinner';
import PageWrapper from '../components/layout/PageWrapper';
import { useAuth } from '../context/AuthContext';

export default function SetDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [set, setSet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all | owned | missing
  const [adding, setAdding] = useState(null);

  useEffect(() => {
    getSet(id)
      .then((res) => setSet(res.data.set))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleQuickAdd(card) {
    if (!user || adding) return;
    setAdding(card.id);
    try {
      await addToCollection({ cardId: card.id });
      setSet((prev) => ({
        ...prev,
        cards: prev.cards.map((c) => c.id === card.id ? { ...c, owned: true } : c),
      }));
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add card');
    } finally {
      setAdding(null);
    }
  }

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (!set) return <div className="text-center py-20 text-slate-400">Set not found</div>;

  const ownedCount = set.cards.filter((c) => c.owned).length;
  const completion = set.printedTotal > 0 ? Math.round((ownedCount / set.printedTotal) * 100) : 0;

  const filtered = set.cards.filter((c) => {
    if (filter === 'owned') return c.owned;
    if (filter === 'missing') return !c.owned;
    return true;
  });

  return (
    <PageWrapper>
      {/* Set header */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 mb-6">
        <div className="flex items-center gap-6 flex-wrap">
          {set.logoUrl && <img src={set.logoUrl} alt={set.name} className="h-16 object-contain" />}
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-white">{set.name}</h1>
            <p className="text-slate-400 text-sm">{set.series} · Released {set.releaseDate}</p>
            <div className="flex items-center gap-4 mt-3">
              <div className="text-sm">
                <span className="text-green-400 font-semibold">{ownedCount}</span>
                <span className="text-slate-400"> / {set.printedTotal} cards</span>
              </div>
              <div className="flex-1 max-w-48 h-2 bg-slate-700 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${completion === 100 ? 'bg-green-500' : 'bg-indigo-500'}`}
                  style={{ width: `${completion}%` }} />
              </div>
              <span className={`text-sm font-semibold ${completion === 100 ? 'text-green-400' : 'text-slate-300'}`}>
                {completion}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-4">
        {['all', 'owned', 'missing'].map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors
              ${filter === f ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>
            {f} {f === 'owned' ? `(${ownedCount})` : f === 'missing' ? `(${set.cards.length - ownedCount})` : `(${set.cards.length})`}
          </button>
        ))}
        {user && (
          <p className="text-xs text-slate-500 self-center ml-2">Click a card to add to collection</p>
        )}
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-2">
        {filtered.map((card) => (
          <CardTile
            key={card.id}
            card={card}
            owned={card.owned}
            onClick={user && !card.owned ? () => handleQuickAdd(card) : undefined}
          />
        ))}
      </div>
    </PageWrapper>
  );
}

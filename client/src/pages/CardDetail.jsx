import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getCard, refreshPrice } from '../api/cards';
import { addToCollection } from '../api/collection';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import Spinner from '../components/ui/Spinner';
import Badge from '../components/ui/Badge';
import PriceTag from '../components/ui/PriceTag';
import PageWrapper from '../components/layout/PageWrapper';
import { useAuth } from '../context/AuthContext';

export default function CardDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [card, setCard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    getCard(id).then((res) => setCard(res.data.card)).finally(() => setLoading(false));
  }, [id]);

  async function handleRefreshPrice() {
    setRefreshing(true);
    try {
      const res = await refreshPrice(id);
      setCard((prev) => ({ ...prev, ...res.data.card }));
    } finally {
      setRefreshing(false);
    }
  }

  async function handleAddToCollection() {
    try {
      await addToCollection({ cardId: id });
      setAdded(true);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed');
    }
  }

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (!card) return <div className="text-center py-20 text-slate-400">Card not found</div>;

  const chartData = card.priceHistory
    ?.slice(-30)
    .map((h) => ({
      date: new Date(h.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      market: h.priceMarket,
      low: h.priceLow,
      high: h.priceHigh,
    }))
    .filter((d) => d.market) || [];

  return (
    <PageWrapper>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card image */}
        <div className="md:col-span-1">
          {card.imageUrlLarge ? (
            <img src={card.imageUrlLarge} alt={card.name} className="w-full max-w-xs mx-auto rounded-2xl shadow-2xl" />
          ) : (
            <div className="aspect-[2.5/3.5] bg-slate-800 rounded-2xl flex items-center justify-center text-slate-500">
              No image
            </div>
          )}
        </div>

        {/* Details */}
        <div className="md:col-span-2 space-y-4">
          <div>
            <h1 className="text-3xl font-bold text-white">{card.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Link to={`/sets/${card.setId}`} className="text-indigo-400 hover:underline text-sm">
                {card.set?.name}
              </Link>
              <span className="text-slate-500 text-sm">· #{card.number}</span>
              {card.rarity && <Badge color="indigo">{card.rarity}</Badge>}
              {card.types?.map((t) => <Badge key={t} color="blue">{t}</Badge>)}
            </div>
          </div>

          {/* Prices */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-slate-300">Market Prices (TCGPlayer)</h2>
              {user && (
                <button onClick={handleRefreshPrice} disabled={refreshing}
                  className="text-xs text-indigo-400 hover:text-indigo-300 disabled:opacity-50">
                  {refreshing ? 'Refreshing...' : '↻ Refresh'}
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Market', val: card.marketPrice },
                { label: 'Low', val: card.marketPriceLow },
                { label: 'Mid', val: card.marketPriceMid },
                { label: 'High', val: card.marketPriceHigh },
              ].map(({ label, val }) => (
                <div key={label} className="text-center">
                  <p className="text-xs text-slate-500 mb-0.5">{label}</p>
                  <PriceTag price={val} size={label === 'Market' ? 'lg' : 'md'} />
                </div>
              ))}
            </div>
            {card.lastPriceUpdate && (
              <p className="text-xs text-slate-600 mt-2">
                Updated {new Date(card.lastPriceUpdate).toLocaleDateString()}
              </p>
            )}
          </div>

          {/* Actions */}
          {user && (
            <div className="flex gap-3">
              <button onClick={handleAddToCollection} disabled={added}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors
                  ${added ? 'bg-green-900 text-green-400' : 'bg-green-600 hover:bg-green-500 text-white'}`}>
                {added ? '✓ In Collection' : '+ Add to Collection'}
              </button>
              <Link to={`/marketplace/create`} state={{ cardId: id, cardName: card.name }}
                className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors">
                List for Sale
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Price history chart */}
      {chartData.length > 0 && (
        <div className="mt-8 bg-slate-800 border border-slate-700 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-slate-300 mb-4">Price History (last 30 days)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={(v) => `$${v}`} />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
                formatter={(v) => [`$${v?.toFixed(2)}`, '']}
              />
              <Line type="monotone" dataKey="market" stroke="#6366f1" strokeWidth={2} dot={false} name="Market" />
              <Line type="monotone" dataKey="low" stroke="#22c55e" strokeWidth={1.5} dot={false} name="Low" strokeDasharray="4 2" />
              <Line type="monotone" dataKey="high" stroke="#f59e0b" strokeWidth={1.5} dot={false} name="High" strokeDasharray="4 2" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </PageWrapper>
  );
}

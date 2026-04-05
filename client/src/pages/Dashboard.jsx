import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCollection } from '../api/collection';
import { getMyListings } from '../api/listings';
import { getInventory } from '../api/inventory';
import { syncSets } from '../api/sets';
import Spinner from '../components/ui/Spinner';
import PageWrapper from '../components/layout/PageWrapper';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');

  useEffect(() => {
    Promise.all([
      getCollection(),
      getMyListings().catch(() => ({ data: { listings: [] } })),
      getInventory().catch(() => ({ data: { items: [] } })),
    ]).then(([col, list, inv]) => {
      const listings = list.data.listings;
      const activeListings = listings.filter((l) => l.status === 'ACTIVE');
      const soldListings = listings.filter((l) => l.status === 'SOLD');
      const revenue = soldListings.reduce((sum, l) => sum + (l.soldPrice || 0), 0);

      setStats({
        totalCards: col.data.total,
        uniqueCards: col.data.items.length,
        collectionValue: col.data.estimatedValue,
        activeListings: activeListings.length,
        totalRevenue: revenue,
        inventoryItems: inv.data.items.length,
      });
    }).finally(() => setLoading(false));
  }, []);

  async function handleSync() {
    setSyncing(true);
    setSyncMsg('');
    try {
      const res = await syncSets();
      setSyncMsg(res.data.message);
    } catch {
      setSyncMsg('Sync failed — check server logs');
    } finally {
      setSyncing(false);
    }
  }

  return (
    <PageWrapper title={`Welcome, ${user?.username} 👋`}>
      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : (
        <>
          {/* Stats grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            {[
              { label: 'Total Cards', value: stats.totalCards, color: 'text-white' },
              { label: 'Unique Cards', value: stats.uniqueCards, color: 'text-white' },
              { label: 'Collection Value', value: `$${stats.collectionValue?.toFixed(2)}`, color: 'text-green-400' },
              { label: 'Active Listings', value: stats.activeListings, color: 'text-indigo-400' },
              { label: 'Revenue', value: `$${stats.totalRevenue?.toFixed(2)}`, color: 'text-green-400' },
              { label: 'Inventory Items', value: stats.inventoryItems, color: 'text-white' },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-slate-800 border border-slate-700 rounded-xl p-4">
                <p className="text-xs text-slate-500 mb-1">{label}</p>
                <p className={`text-xl font-bold ${color}`}>{value}</p>
              </div>
            ))}
          </div>

          {/* Quick actions */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
            {[
              { label: 'Browse Sets', desc: 'View all TCG sets & your completion', to: '/sets', color: 'border-indigo-700 hover:border-indigo-500' },
              { label: 'Add Cards', desc: 'Search and add to your collection', to: '/collection/add', color: 'border-green-700 hover:border-green-500' },
              { label: 'Scan Cards', desc: 'Use AI to identify physical cards', to: '/scan', color: 'border-purple-700 hover:border-purple-500' },
              { label: 'Create Listing', desc: 'List a card or sealed product', to: '/marketplace/create', color: 'border-yellow-700 hover:border-yellow-500' },
              { label: 'My Listings', desc: 'Manage your active listings', to: '/marketplace/my', color: 'border-blue-700 hover:border-blue-500' },
              { label: 'Inventory', desc: 'Boxes, tins, and packs', to: '/inventory', color: 'border-orange-700 hover:border-orange-500' },
            ].map(({ label, desc, to, color }) => (
              <Link key={to} to={to}
                className={`bg-slate-800 border rounded-xl p-4 transition-all hover:bg-slate-750 ${color}`}>
                <p className="font-semibold text-white text-sm">{label}</p>
                <p className="text-xs text-slate-400 mt-1">{desc}</p>
              </Link>
            ))}
          </div>

          {/* Sync section */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-300 mb-2">Pokemon TCG Data Sync</h2>
            <p className="text-xs text-slate-500 mb-3">
              Sync all sets and card data from pokemontcg.io. Run this once after setup or to get new sets.
            </p>
            <div className="flex items-center gap-3">
              <button onClick={handleSync} disabled={syncing}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm rounded-lg transition-colors">
                {syncing ? <span className="flex items-center gap-2"><Spinner size="sm" /> Syncing...</span> : 'Sync Now'}
              </button>
              {syncMsg && <p className="text-sm text-green-400">{syncMsg}</p>}
            </div>
          </div>
        </>
      )}
    </PageWrapper>
  );
}

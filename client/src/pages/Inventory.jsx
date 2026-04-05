import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getInventory, deleteInventory, updateInventory } from '../api/inventory';
import Spinner from '../components/ui/Spinner';
import Badge from '../components/ui/Badge';
import PriceTag from '../components/ui/PriceTag';
import PageWrapper from '../components/layout/PageWrapper';

const typeColors = { BOX: 'indigo', TIN: 'blue', PACK: 'yellow', BUNDLE: 'green', OTHER: 'gray' };
const statusColors = { IN_STOCK: 'green', LISTED: 'yellow', SOLD: 'gray' };

export default function Inventory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    getInventory({ type: filter || undefined })
      .then((res) => setItems(res.data.items))
      .finally(() => setLoading(false));
  }, [filter]);

  async function handleDelete(id) {
    if (!confirm('Delete this inventory item?')) return;
    await deleteInventory(id);
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  return (
    <PageWrapper
      title="Inventory"
      action={
        <Link to="/inventory/add"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors">
          + Add Item
        </Link>
      }
    >
      {/* Type filter */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {['', 'BOX', 'TIN', 'PACK', 'BUNDLE', 'OTHER'].map((t) => (
          <button key={t} onClick={() => setFilter(t)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors
              ${filter === t ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>
            {t || 'All'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          No inventory. <Link to="/inventory/add" className="text-indigo-400 hover:underline">Add an item →</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <div key={item.id} className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
              {item.images?.[0] && (
                <div className="aspect-video bg-slate-900 overflow-hidden">
                  <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-white">{item.name}</p>
                    {item.set && <p className="text-xs text-slate-500">{item.set.name}</p>}
                  </div>
                  <div className="flex flex-col gap-1 items-end">
                    <Badge color={typeColors[item.type] || 'gray'}>{item.type}</Badge>
                    <Badge color={statusColors[item.status] || 'gray'}>{item.status}</Badge>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <div>
                    <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                    {item.purchasePrice && <p className="text-xs text-slate-500">Cost: ${item.purchasePrice.toFixed(2)}</p>}
                  </div>
                  <PriceTag price={item.askingPrice} label="Ask:" />
                </div>
                <div className="flex gap-2 mt-3">
                  <Link to={`/marketplace/create?inventoryId=${item.id}`}
                    className="flex-1 py-1.5 text-xs text-center bg-indigo-900/40 hover:bg-indigo-800 text-indigo-300 rounded transition-colors">
                    List for Sale
                  </Link>
                  <button onClick={() => handleDelete(item.id)}
                    className="flex-1 py-1.5 text-xs bg-red-900/30 hover:bg-red-800/50 text-red-400 rounded transition-colors">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </PageWrapper>
  );
}

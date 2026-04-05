import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyListings, markSold, deleteListing } from '../api/listings';
import ListingCard from '../components/listings/ListingCard';
import Spinner from '../components/ui/Spinner';
import PageWrapper from '../components/layout/PageWrapper';

export default function MyListings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyListings().then((res) => setListings(res.data.listings)).finally(() => setLoading(false));
  }, []);

  async function handleMarkSold(listing) {
    const price = prompt('Sold price? (leave blank for asking price)', listing.askingPrice);
    if (price === null) return;
    await markSold(listing.id, price || listing.askingPrice);
    setListings((prev) => prev.map((l) => l.id === listing.id ? { ...l, status: 'SOLD' } : l));
  }

  async function handleDelete(listing) {
    if (!confirm('Delete this listing?')) return;
    await deleteListing(listing.id);
    setListings((prev) => prev.filter((l) => l.id !== listing.id));
  }

  return (
    <PageWrapper
      title="My Listings"
      action={
        <Link to="/marketplace/create"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors">
          + New Listing
        </Link>
      }
    >
      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : listings.length === 0 ? (
        <div className="text-center py-20 text-slate-400">No listings yet. <Link to="/marketplace/create" className="text-indigo-400 hover:underline">Create one →</Link></div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l} showActions onMarkSold={handleMarkSold} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </PageWrapper>
  );
}

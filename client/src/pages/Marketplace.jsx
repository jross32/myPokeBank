import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getListings } from '../api/listings';
import ListingCard from '../components/listings/ListingCard';
import Spinner from '../components/ui/Spinner';
import PageWrapper from '../components/layout/PageWrapper';

export default function Marketplace() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [condition, setCondition] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  function fetchListings() {
    setLoading(true);
    getListings({ search: search || undefined, condition: condition || undefined, page })
      .then((res) => {
        setListings(res.data.listings);
        setTotalPages(res.data.pages);
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => { fetchListings(); }, [search, condition, page]);

  return (
    <PageWrapper
      title="Marketplace"
      action={
        <Link to="/marketplace/create"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors">
          + Create Listing
        </Link>
      }
    >
      <div className="flex gap-3 mb-6 flex-wrap">
        <input type="text" placeholder="Search listings..." value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="bg-slate-800 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 w-56" />
        <select value={condition} onChange={(e) => { setCondition(e.target.value); setPage(1); }}
          className="bg-slate-800 border border-slate-600 text-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
          <option value="">All Conditions</option>
          {['NM', 'LP', 'MP', 'HP', 'DMG'].map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : listings.length === 0 ? (
        <div className="text-center py-20 text-slate-400">No listings found.</div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {listings.map((l) => <ListingCard key={l.id} listing={l} />)}
          </div>
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                className="px-4 py-2 bg-slate-800 border border-slate-600 text-slate-300 rounded-lg disabled:opacity-40 hover:bg-slate-700 text-sm">
                Previous
              </button>
              <span className="px-4 py-2 text-slate-400 text-sm">{page} / {totalPages}</span>
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="px-4 py-2 bg-slate-800 border border-slate-600 text-slate-300 rounded-lg disabled:opacity-40 hover:bg-slate-700 text-sm">
                Next
              </button>
            </div>
          )}
        </>
      )}
    </PageWrapper>
  );
}

import { useState, useEffect } from 'react';
import { getSets } from '../api/sets';
import SetCard from '../components/sets/SetCard';
import Spinner from '../components/ui/Spinner';
import PageWrapper from '../components/layout/PageWrapper';

export default function Sets() {
  const [sets, setSets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [series, setSeries] = useState('');

  useEffect(() => {
    getSets()
      .then((res) => setSets(res.data.sets))
      .finally(() => setLoading(false));
  }, []);

  const seriesList = [...new Set(sets.map((s) => s.series))];
  const filtered = sets.filter((s) => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase());
    const matchSeries = !series || s.series === series;
    return matchSearch && matchSeries;
  });

  return (
    <PageWrapper title="Pokemon Sets">
      {/* Filters */}
      <div className="flex gap-3 mb-6 flex-wrap">
        <input
          type="text" placeholder="Search sets..." value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-slate-800 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 w-48"
        />
        <select value={series} onChange={(e) => setSeries(e.target.value)}
          className="bg-slate-800 border border-slate-600 text-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
          <option value="">All Series</option>
          {seriesList.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <span className="text-slate-400 text-sm self-center">{filtered.length} sets</span>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {filtered.map((set) => <SetCard key={set.id} set={set} />)}
        </div>
      )}
    </PageWrapper>
  );
}

import { Link } from 'react-router-dom';

export default function SetCard({ set }) {
  const completion = set.completion ?? 0;
  const owned = set.ownedCount ?? 0;

  return (
    <Link
      to={`/sets/${set.id}`}
      className="bg-slate-800 border border-slate-700 rounded-xl p-4 hover:border-indigo-500 transition-all hover:shadow-lg hover:shadow-indigo-900/20 flex flex-col gap-3"
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-center">
        {set.logoUrl ? (
          <img src={set.logoUrl} alt={set.name} className="max-h-full max-w-full object-contain" />
        ) : (
          <span className="text-slate-400 font-semibold text-sm text-center">{set.name}</span>
        )}
      </div>

      {/* Info */}
      <div>
        <p className="text-sm font-semibold text-white truncate">{set.name}</p>
        <p className="text-xs text-slate-500">{set.series} · {set.releaseDate}</p>
      </div>

      {/* Progress */}
      <div>
        <div className="flex justify-between text-xs mb-1">
          <span className="text-slate-400">{owned} / {set.printedTotal}</span>
          <span className={completion === 100 ? 'text-green-400 font-semibold' : 'text-slate-400'}>
            {completion}%
          </span>
        </div>
        <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${completion === 100 ? 'bg-green-500' : 'bg-indigo-500'}`}
            style={{ width: `${completion}%` }}
          />
        </div>
      </div>
    </Link>
  );
}

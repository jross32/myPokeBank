import { Link } from 'react-router-dom';
import PriceTag from '../ui/PriceTag';

export default function CardTile({ card, owned = false, onClick }) {
  const inner = (
    <div className={`relative rounded-lg overflow-hidden border transition-all cursor-pointer group
      ${owned ? 'border-green-600 shadow-green-900/30 shadow-lg' : 'border-slate-700 hover:border-slate-500'}`}
    >
      {/* Card image */}
      <div className="aspect-[2.5/3.5] bg-slate-800 overflow-hidden">
        {card.imageUrlSmall ? (
          <img
            src={card.imageUrlSmall}
            alt={card.name}
            className={`w-full h-full object-cover transition-transform group-hover:scale-105 ${!owned ? 'opacity-60' : ''}`}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-600 text-xs text-center p-2">
            {card.name}
          </div>
        )}
      </div>

      {/* Owned badge */}
      {owned && (
        <div className="absolute top-1.5 right-1.5 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center shadow">
          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
      )}

      {/* Info footer */}
      <div className="p-2 bg-slate-800/90">
        <p className="text-xs font-medium text-slate-200 truncate">{card.name}</p>
        <div className="flex items-center justify-between mt-0.5">
          <span className="text-xs text-slate-500">#{card.number}</span>
          <PriceTag price={card.marketPrice} size="sm" />
        </div>
      </div>
    </div>
  );

  if (onClick) return <div onClick={onClick}>{inner}</div>;
  return <Link to={`/cards/${card.id}`}>{inner}</Link>;
}

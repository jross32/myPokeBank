import { Link } from 'react-router-dom';
import Badge from '../ui/Badge';
import PriceTag from '../ui/PriceTag';

const conditionColors = { NM: 'green', LP: 'blue', MP: 'yellow', HP: 'red', DMG: 'red' };
const statusColors = { ACTIVE: 'green', SOLD: 'gray', DRAFT: 'yellow' };

export default function ListingCard({ listing, showActions, onMarkSold, onDelete }) {
  const img = listing.images?.[0] || listing.card?.imageUrlLarge || listing.card?.imageUrlSmall;

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden hover:border-slate-500 transition-all">
      <Link to={`/listings/${listing.id}`}>
        <div className="aspect-square bg-slate-900 overflow-hidden">
          {img ? (
            <img src={img} alt={listing.title} className="w-full h-full object-cover" loading="lazy" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-600 text-sm">No image</div>
          )}
        </div>
      </Link>

      <div className="p-3">
        <p className="text-sm font-semibold text-white truncate">{listing.title}</p>
        <div className="flex items-center gap-2 mt-1">
          <Badge color={conditionColors[listing.condition] || 'gray'}>{listing.condition}</Badge>
          {showActions && <Badge color={statusColors[listing.status] || 'gray'}>{listing.status}</Badge>}
        </div>
        <div className="flex items-center justify-between mt-2">
          <PriceTag price={listing.askingPrice} size="md" />
          {listing.user && (
            <span className="text-xs text-slate-500">@{listing.user.username}</span>
          )}
        </div>

        {showActions && (
          <div className="flex gap-2 mt-3">
            {listing.status === 'ACTIVE' && (
              <button
                onClick={() => onMarkSold?.(listing)}
                className="flex-1 py-1 text-xs bg-green-700 hover:bg-green-600 text-white rounded transition-colors"
              >
                Mark Sold
              </button>
            )}
            <button
              onClick={() => onDelete?.(listing)}
              className="flex-1 py-1 text-xs bg-red-900/50 hover:bg-red-800 text-red-300 rounded transition-colors"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PriceTag({ price, label, size = 'md' }) {
  if (!price) return <span className="text-slate-500 text-sm">—</span>;
  const text = size === 'lg' ? 'text-2xl font-bold' : size === 'sm' ? 'text-xs' : 'text-sm font-semibold';
  return (
    <span className={`text-green-400 ${text}`}>
      {label && <span className="text-slate-400 font-normal mr-1">{label}</span>}
      ${price.toFixed(2)}
    </span>
  );
}

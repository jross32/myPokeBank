const colors = {
  green: 'bg-green-900/50 text-green-400 border border-green-700',
  red: 'bg-red-900/50 text-red-400 border border-red-700',
  yellow: 'bg-yellow-900/50 text-yellow-400 border border-yellow-700',
  blue: 'bg-blue-900/50 text-blue-400 border border-blue-700',
  gray: 'bg-slate-700 text-slate-300',
  indigo: 'bg-indigo-900/50 text-indigo-400 border border-indigo-700',
};

export default function Badge({ children, color = 'gray', className = '' }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${colors[color]} ${className}`}>
      {children}
    </span>
  );
}

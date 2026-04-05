export default function PageWrapper({ children, title, action }) {
  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {(title || action) && (
        <div className="flex items-center justify-between mb-6">
          {title && <h1 className="text-2xl font-bold text-white">{title}</h1>}
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

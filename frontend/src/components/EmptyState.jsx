import { Link } from 'react-router-dom';
import { PackageOpen } from 'lucide-react';

export default function EmptyState({
  icon: Icon = PackageOpen,
  title = 'Nothing here yet',
  description = 'Try adjusting your search or exploring another category.',
  actionLabel,
  actionTo,
  onAction,
}) {
  return (
    <div className="bg-white rounded-3xl border border-neutral-100 p-10 text-center flex flex-col items-center justify-center shadow-card">
      <div className="w-16 h-16 rounded-2xl bg-[#FFF9D6] flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-[#111111]" strokeWidth={1.8} />
      </div>
      <h3 className="text-lg font-bold text-[#111111]">{title}</h3>
      <p className="text-sm text-neutral-500 mt-1.5 max-w-sm">{description}</p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-5 inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-[#111111] text-[#F7D51D] font-bold text-sm hover:bg-neutral-800 transition"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          onClick={onAction}
          className="mt-5 inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-[#111111] text-[#F7D51D] font-bold text-sm hover:bg-neutral-800 transition"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

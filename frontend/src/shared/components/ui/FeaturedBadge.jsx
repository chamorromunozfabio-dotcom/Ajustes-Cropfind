import { Trophy } from 'lucide-react';

export default function FeaturedBadge({ size = 'sm' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white font-bold border border-amber-300 shadow-sm ${
        size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[10px]'
      }`}
    >
      <Trophy className={size === 'md' ? 'w-3.5 h-3.5' : 'w-3 h-3'} />
      Destacada del mes
    </span>
  );
}
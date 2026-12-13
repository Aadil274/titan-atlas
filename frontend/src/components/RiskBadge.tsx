const BADGE_STYLES: Record<string, string> = {
  CRITICAL: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
  HIGH: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  FRAGILE: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
  MEDIUM: 'bg-yellow-500/15 text-yellow-200 border-yellow-500/40',
  MODERATE: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  LOW: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  HEALTHY: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
};

interface RiskBadgeProps {
  level?: string | null;
}

export function RiskBadge({ level }: RiskBadgeProps) {
  const normalized = (level || 'UNKNOWN').toUpperCase();
  const style =
    BADGE_STYLES[normalized] ?? 'bg-slate-700/40 text-slate-300 border-slate-600/50';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style}`}
    >
      {normalized}
    </span>
  );
}

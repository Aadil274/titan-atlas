import { AlertTriangle, Clock, FileText, Layers } from 'lucide-react';
import type { ExecutiveBrief, SimulationData } from '../api/titan';
import { RiskBadge } from './RiskBadge';

interface SimulationResultViewProps {
  simulation: SimulationData;
  brief?: ExecutiveBrief;
  narrative?: string;
}

export function SimulationResultView({
  simulation,
  brief,
  narrative,
}: SimulationResultViewProps) {
  const timelineBuckets = [
    { label: 'Day 0 — Immediate', items: simulation.timeline?.day_0 ?? [] },
    { label: 'Day 7 — Secondary', items: simulation.timeline?.day_7 ?? [] },
    { label: 'Day 30 — Downstream', items: simulation.timeline?.day_30 ?? [] },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-white/10 bg-[#080e1f]/85 backdrop-blur-md p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-cyan-300">
              {simulation.event} · Epicenter: {simulation.source}
            </p>
            <h3 className="text-lg font-semibold text-white mt-0.5">
              {brief?.title || simulation.scenario || `${simulation.source} Disruption`}
            </h3>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-300 bg-slate-950/80 border border-white/10 px-2.5 py-1 rounded-lg font-mono">
              Blast Radius: <strong className="text-white">{simulation.blast_radius}</strong>
            </span>
            <RiskBadge level={simulation.severity} />
          </div>
        </div>

        {narrative && (
          <div className="rounded-xl border border-cyan-500/25 bg-cyan-950/20 p-3.5 text-sm text-slate-200 flex gap-2.5">
            <FileText className="h-4 w-4 text-cyan-300 shrink-0 mt-0.5" />
            <p>{narrative}</p>
          </div>
        )}

        <div>
          <p className="text-[11px] uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5" />
            Affected Entities ({simulation.affected_nodes.length})
          </p>
          {simulation.affected_nodes.length === 0 ? (
            <p className="text-sm text-slate-400">No downstream dependents impacted.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {simulation.affected_nodes.map((node) => (
                <span
                  key={node}
                  className="px-2.5 py-1 rounded-md text-xs font-medium bg-rose-500/15 text-rose-200 border border-rose-500/30"
                >
                  {node}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {timelineBuckets.map((bucket) => (
          <div
            key={bucket.label}
            className="rounded-xl border border-white/10 bg-[#080e1f]/80 p-4 space-y-2"
          >
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <Clock className="h-3.5 w-3.5 text-cyan-300" />
              <span>{bucket.label}</span>
            </div>
            {bucket.items.length === 0 ? (
              <p className="text-xs text-slate-500">No impacts recorded in window.</p>
            ) : (
              <ul className="space-y-1 text-xs text-slate-200">
                {bucket.items.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>

      {brief && (
        <div className="rounded-2xl border border-white/10 bg-[#080e1f]/85 p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <AlertTriangle className="h-4 w-4 text-amber-300" />
            <span>Executive Brief</span>
          </div>
          <p className="text-xs leading-relaxed text-slate-300">{brief.summary}</p>
          {brief.affected_industries.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-400">Affected industries:</span>
              {brief.affected_industries.map((ind) => (
                <span
                  key={ind}
                  className="px-2 py-0.5 rounded bg-slate-950/75 border border-white/10 text-slate-200"
                >
                  {ind}
                </span>
              ))}
            </div>
          )}
          {brief.key_findings.length > 0 && (
            <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
              {brief.key_findings.map((finding) => (
                <li key={finding}>{finding}</li>
              ))}
            </ul>
          )}
          <p className="text-xs text-emerald-300/90 border-t border-white/10 pt-2.5">
            Recommendation: {brief.recommendation}
          </p>
        </div>
      )}
    </div>
  );
}

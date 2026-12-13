import { useGraphTopology, useHealth, useNetworkSummary } from '../api/atlas';
import { API_BASE_URL, extractApiError } from '../api/client';
import { RiskBadge } from '../components/RiskBadge';

export default function Settings() {
  const healthQuery = useHealth();
  const summaryQuery = useNetworkSummary();
  const graphQuery = useGraphTopology();

  const geolocatedCount =
    graphQuery.data?.nodes.filter((n) => typeof n.lat === 'number' && typeof n.lng === 'number')
      .length ?? 0;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          System &amp; Geospatial Telemetry
        </h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Backend API connectivity, Neo4j health diagnostics, and Earth coordinate coverage.
        </p>
      </header>

      <div className="rounded-2xl border border-white/10 bg-[#080e1f]/85 backdrop-blur-md p-5 space-y-4 text-sm max-w-2xl">
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-400">API Base URL</span>
          <code className="text-xs bg-slate-950 border border-white/10 px-2.5 py-1 rounded text-cyan-300">
            {API_BASE_URL}
          </code>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-400">Database Status</span>
          <span className="font-mono text-xs text-slate-200">
            {healthQuery.isLoading
              ? 'Checking...'
              : healthQuery.isError
                ? extractApiError(healthQuery.error)
                : `${healthQuery.data?.status ?? 'unknown'} (${healthQuery.data?.database ?? 'unknown'})`}
          </span>
        </div>

        {graphQuery.data && (
          <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-3">
            <span className="text-slate-400">Geolocated Earth Pins</span>
            <span className="font-mono text-xs text-emerald-300">
              {geolocatedCount} / {graphQuery.data.total_nodes} nodes
            </span>
          </div>
        )}

        {healthQuery.data && (
          <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-3">
            <span className="text-slate-400">
              LLM Intelligence ({healthQuery.data.llm_model ?? 'gemini-3.8-flash'})
            </span>
            <span
              className={`font-mono text-xs ${
                healthQuery.data.llm_configured ? 'text-emerald-300' : 'text-amber-300'
              }`}
            >
              {healthQuery.data.llm_configured
                ? 'Active (Gemini API)'
                : 'Graph Fallback (add GEMINI_API_KEY in backend/.env)'}
            </span>
          </div>
        )}

        {summaryQuery.data && (
          <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-3">
            <span className="text-slate-400">
              Graph Network ({summaryQuery.data.total_nodes} entities)
            </span>
            <RiskBadge level={summaryQuery.data.network_health} />
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            void healthQuery.refetch();
            void summaryQuery.refetch();
            void graphQuery.refetch();
          }}
          className="px-3.5 py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-400/35 text-cyan-200 hover:bg-cyan-500/30 transition-colors text-xs font-medium"
        >
          Recheck Diagnostics
        </button>
      </div>
    </div>
  );
}

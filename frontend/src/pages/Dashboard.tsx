import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Crosshair, Globe2, MapPin, ShieldAlert } from 'lucide-react';
import { useDashboard, useGraphTopology } from '../api/atlas';
import { extractApiError } from '../api/client';
import { EarthGlobe } from '../components/EarthGlobe';
import { RiskBadge } from '../components/RiskBadge';
import { formatCoord } from '../utils/geo';

export default function Dashboard() {
  const navigate = useNavigate();
  const dashboardQuery = useDashboard();
  const graphQuery = useGraphTopology();
  const [focusedNode, setFocusedNode] = useState<string | null>(null);

  const criticalSet = useMemo(() => {
    const set = new Set<string>();
    dashboardQuery.data?.network_summary.critical_nodes.forEach((n) => set.add(n));
    return set;
  }, [dashboardQuery.data]);

  const focusedMetadata = useMemo(
    () => graphQuery.data?.nodes.find((n) => n.name === focusedNode) ?? null,
    [focusedNode, graphQuery.data],
  );

  const data = dashboardQuery.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Global Supply-Chain Risk Command Center
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Real-time geospatial topology, systemic concentration hotspots, and cascading blast
            intelligence.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/atlas"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-slate-200 transition-colors text-xs font-medium"
          >
            <Globe2 className="h-3.5 w-3.5 text-cyan-300" />
            <span>Open Globe Explorer</span>
          </Link>
          <Link
            to="/scenario"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-cyan-100 hover:bg-cyan-500/30 transition-colors text-xs font-medium"
          >
            <span>Simulate Disruption</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {(dashboardQuery.isError || graphQuery.isError) && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 p-4 text-sm text-rose-200">
          Failed to load command center:{' '}
          {extractApiError(dashboardQuery.error || graphQuery.error)}
        </div>
      )}

      {/* Hero Geospatial Globe + Executive Telemetry HUD */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <div className="xl:col-span-8 flex flex-col gap-3">
          {graphQuery.isLoading ? (
            <div className="h-[520px] rounded-2xl border border-white/10 bg-slate-950/60 flex items-center justify-center text-sm text-slate-400">
              Rendering Earth topology...
            </div>
          ) : (
            <EarthGlobe
              nodes={graphQuery.data?.nodes ?? []}
              edges={graphQuery.data?.edges ?? []}
              selectedNode={focusedNode}
              impactNodes={criticalSet}
              onSelectNode={(name) => setFocusedNode(name)}
              heightClassName="h-[520px]"
            />
          )}

          {focusedMetadata && (
            <div className="rounded-xl border border-cyan-400/30 bg-slate-950/80 backdrop-blur-md px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 font-semibold text-white text-sm">
                  <MapPin className="h-4 w-4 text-cyan-300" />
                  {focusedMetadata.name}
                </span>
                <span className="text-slate-400">{focusedMetadata.location}</span>
                <span className="font-mono text-cyan-300 tabular-nums">
                  {formatCoord(focusedMetadata.lat, focusedMetadata.lng)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFocusedNode(null)}
                  className="px-2.5 py-1 rounded-md border border-white/10 text-slate-300 hover:bg-white/5"
                >
                  Clear Focus
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/atlas?node=${encodeURIComponent(focusedMetadata.name)}`)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-cyan-500/20 border border-cyan-400/40 text-cyan-100 hover:bg-cyan-500/30 font-medium"
                >
                  <span>Full Analysis</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="xl:col-span-4 flex flex-col gap-4">
          {dashboardQuery.isLoading && (
            <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-6 text-sm text-slate-400">
              Loading network intelligence...
            </div>
          )}

          {data && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/10 bg-[#080e1f]/80 backdrop-blur-md p-4">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Network Health
                  </p>
                  <div className="mt-2">
                    <RiskBadge level={data.network_summary.network_health} />
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#080e1f]/80 backdrop-blur-md p-4">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Highest Risk
                  </p>
                  <button
                    type="button"
                    onClick={() => setFocusedNode(data.network_summary.highest_risk_node)}
                    className="mt-1 inline-flex items-center gap-1.5 text-xl font-semibold text-amber-300 hover:text-amber-200"
                  >
                    <Crosshair className="h-4 w-4" />
                    <span>{data.network_summary.highest_risk_node}</span>
                  </button>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#080e1f]/80 backdrop-blur-md p-4">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Avg. Resilience
                  </p>
                  <p className="text-xl font-mono font-semibold text-white mt-1 tabular-nums">
                    {data.network_summary.average_resilience}
                    <span className="text-xs text-slate-400 font-sans ml-1">/ 100</span>
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#080e1f]/80 backdrop-blur-md p-4">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Tracked Entities
                  </p>
                  <p className="text-xl font-mono font-semibold text-white mt-1 tabular-nums">
                    {data.network_summary.total_nodes}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#080e1f]/80 backdrop-blur-md p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
                  <ShieldAlert className="h-4 w-4" />
                  <span>Executive Brief</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  {data.network_summary.executive_summary}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#080e1f]/80 backdrop-blur-md p-4 space-y-3 flex-1">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Fly Globe to Critical Hubs
                  </h2>
                  <span className="text-[11px] text-rose-300 font-mono">
                    {data.network_summary.critical_nodes.length} CRITICAL
                  </span>
                </div>
                <div className="space-y-2">
                  {data.critical_nodes.slice(0, 5).map((item) => {
                    const geo = graphQuery.data?.nodes.find((n) => n.name === item.node);
                    const isFocused = focusedNode === item.node;
                    return (
                      <button
                        key={item.node}
                        type="button"
                        onClick={() => setFocusedNode(item.node)}
                        className={`w-full text-left rounded-lg border px-3 py-2 transition-all flex items-center justify-between gap-2 ${
                          isFocused
                            ? 'bg-cyan-500/15 border-cyan-400/50'
                            : 'bg-slate-950/60 border-white/5 hover:border-white/20'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-white truncate">{item.node}</p>
                          <p className="text-[11px] text-slate-400 truncate">
                            {geo?.location ?? 'Global'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono text-xs text-slate-300 tabular-nums">
                            BR:{item.blast_radius}
                          </span>
                          <RiskBadge level={item.criticality} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {data && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#080e1f]/80 backdrop-blur-md p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-white">Top Systemic Risk Rankings</h2>
                <p className="text-xs text-slate-400">
                  Resilience score vs. downstream blast radius across key network entities.
                </p>
              </div>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.systemic_rankings}
                  margin={{ top: 8, right: 12, left: -12, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis
                    dataKey="node"
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                    interval={0}
                    angle={-20}
                    textAnchor="end"
                  />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#050a18',
                      borderColor: '#334155',
                      borderRadius: '0.75rem',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
                  <Bar
                    dataKey="resilience_score"
                    name="Resilience Score"
                    fill="#38bdf8"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="blast_radius"
                    name="Blast Radius"
                    fill="#f59e0b"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#080e1f]/80 backdrop-blur-md p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">AI Stack Concentration Hotspots</h2>
              <RiskBadge level={data.portfolio_hotspots.portfolio_risk} />
            </div>
            <p className="text-xs text-slate-400">
              Benchmark AI portfolio ({data.portfolio_hotspots.portfolio.join(', ')}) shares{' '}
              <strong className="text-white font-mono">
                {data.portfolio_hotspots.concentration_score}%
              </strong>{' '}
              upstream concentration across:
            </p>
            <div className="flex flex-wrap gap-2">
              {data.portfolio_hotspots.single_points_of_failure.map((spof) => (
                <button
                  key={spof}
                  type="button"
                  onClick={() => navigate(`/atlas?node=${encodeURIComponent(spof)}`)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-500/15 text-rose-200 border border-rose-500/35 hover:bg-rose-500/25 transition-colors"
                >
                  {spof}
                </button>
              ))}
            </div>

            <div className="border-t border-white/10 pt-4 space-y-2 max-h-48 overflow-y-auto">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">
                Critical Concentration Ledger
              </p>
              <table className="w-full text-left text-xs">
                <thead className="text-slate-400 border-b border-white/10">
                  <tr>
                    <th className="py-1.5">Entity</th>
                    <th className="py-1.5">Blast</th>
                    <th className="py-1.5">Risk</th>
                    <th className="py-1.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.critical_nodes.map((node) => (
                    <tr key={node.node} className="hover:bg-white/5">
                      <td className="py-1.5 font-medium text-slate-100">
                        <button
                          type="button"
                          onClick={() => navigate(`/atlas?node=${encodeURIComponent(node.node)}`)}
                          className="hover:text-cyan-300"
                        >
                          {node.node}
                        </button>
                      </td>
                      <td className="py-1.5 font-mono text-slate-300">{node.blast_radius}</td>
                      <td className="py-1.5 font-mono text-slate-300">{node.risk_score}</td>
                      <td className="py-1.5 text-right">
                        <RiskBadge level={node.criticality} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Link
              to="/portfolio"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200"
            >
              <span>Analyze custom portfolio on globe</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}

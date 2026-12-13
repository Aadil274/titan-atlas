import { useEffect, useMemo, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useGraphTopology, useNodes } from '../api/atlas';
import { extractApiError } from '../api/client';
import { useAnalyzePortfolio, useMitigation, useSpof } from '../api/titan';
import { EarthGlobe } from '../components/EarthGlobe';
import { RiskBadge } from '../components/RiskBadge';

const DEFAULT_PORTFOLIO = ['OpenAI', 'Anthropic', 'Cohere'];

export default function Portfolio() {
  const [selectedNodes, setSelectedNodes] = useState<string[]>(DEFAULT_PORTFOLIO);
  const [selectedSpof, setSelectedSpof] = useState<string | null>('TSMC');

  const nodesQuery = useNodes();
  const graphQuery = useGraphTopology();
  const portfolioMutation = useAnalyzePortfolio();
  const spofQuery = useSpof();
  const mitigationQuery = useMitigation(selectedSpof);

  useEffect(() => {
    portfolioMutation.mutate(DEFAULT_PORTFOLIO);
    // Run initial analysis once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggleNode(name: string) {
    setSelectedNodes((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name],
    );
  }

  const candidateNodes =
    nodesQuery.data?.filter((n) => n.type !== 'Country').map((n) => n.name) ?? DEFAULT_PORTFOLIO;

  const spofSet = useMemo(() => {
    const set = new Set<string>();
    portfolioMutation.data?.single_points_of_failure.forEach((n) => set.add(n));
    return set;
  }, [portfolioMutation.data]);

  const chainSet = useMemo(() => {
    const set = new Set<string>(selectedNodes);
    if (portfolioMutation.data) {
      Object.values(portfolioMutation.data.dependency_chains).forEach((chain) =>
        chain.forEach((n) => set.add(n)),
      );
    }
    return set;
  }, [portfolioMutation.data, selectedNodes]);

  const activeEdges = useMemo(() => {
    const set = new Set<string>();
    if (portfolioMutation.data) {
      for (const chain of Object.values(portfolioMutation.data.dependency_chains)) {
        for (let i = 0; i < chain.length - 1; i++) {
          set.add(`${chain[i]}->${chain[i + 1]}`);
        }
      }
    }
    return set;
  }, [portfolioMutation.data]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          Portfolio Concentration &amp; Global Choke Points
        </h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Select entities in your stack to reveal shared upstream suppliers and single points of
          failure across the Earth.
        </p>
      </header>

      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-6">
          <EarthGlobe
            nodes={graphQuery.data?.nodes ?? []}
            edges={graphQuery.data?.edges ?? []}
            selectedNode={selectedSpof}
            highlightedNodes={chainSet}
            impactNodes={spofSet}
            activeEdges={activeEdges}
            isolateActiveEdges={Boolean(portfolioMutation.data)}
            onSelectNode={(name) => setSelectedSpof(name)}
            heightClassName="h-[460px]"
          />
        </div>

        <div className="xl:col-span-6 rounded-2xl border border-white/10 bg-[#080e1f]/85 backdrop-blur-md p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-white">
              Selected Portfolio ({selectedNodes.length})
            </h2>
            <button
              type="button"
              disabled={selectedNodes.length === 0 || portfolioMutation.isPending}
              onClick={() => portfolioMutation.mutate(selectedNodes)}
              className="px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 text-xs font-semibold transition-colors"
            >
              {portfolioMutation.isPending ? 'Analyzing...' : 'Analyze Portfolio'}
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {candidateNodes.map((name) => {
              const active = selectedNodes.includes(name);
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => toggleNode(name)}
                  className={`px-2.5 py-1 rounded-md text-xs border transition-colors ${
                    active
                      ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200 font-medium'
                      : 'bg-slate-950/70 border-white/10 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {name}
                </button>
              );
            })}
          </div>

          {portfolioMutation.isError && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-950/30 p-3 text-xs text-rose-200">
              {extractApiError(portfolioMutation.error)}
            </div>
          )}

          {portfolioMutation.data && (
            <div className="border-t border-white/10 pt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-white/10 bg-slate-950/75 p-3">
                  <p className="text-[11px] text-slate-400">Portfolio Risk</p>
                  <div className="mt-1.5">
                    <RiskBadge level={portfolioMutation.data.portfolio_risk} />
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-950/75 p-3">
                  <p className="text-[11px] text-slate-400">Concentration</p>
                  <p className="text-xl font-mono font-semibold text-white mt-1">
                    {portfolioMutation.data.concentration_score}%
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-950/75 p-3">
                  <p className="text-[11px] text-slate-400">Shared SPOFs</p>
                  <p className="text-xl font-mono font-semibold text-amber-300 mt-1">
                    {portfolioMutation.data.single_points_of_failure.length}
                  </p>
                </div>
              </div>

              {portfolioMutation.data.shared_dependencies.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Shared Upstream Dependencies
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {portfolioMutation.data.shared_dependencies.map((dep) => (
                      <button
                        key={dep}
                        type="button"
                        onClick={() => setSelectedSpof(dep)}
                        className="px-2.5 py-1 rounded-md text-xs font-medium bg-rose-500/15 border border-rose-500/35 text-rose-200 hover:bg-rose-500/25"
                      >
                        {dep}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <p className="text-[11px] uppercase tracking-wider text-slate-400">
                  Per-Entity Dependency Chains
                </p>
                <div className="space-y-1.5">
                  {Object.entries(portfolioMutation.data.dependency_chains).map(
                    ([entity, chain]) => (
                      <div
                        key={entity}
                        className="rounded-lg border border-white/10 bg-slate-950/65 px-3 py-2 text-xs flex flex-wrap items-center gap-2"
                      >
                        <span className="font-semibold text-white min-w-[88px]">{entity}</span>
                        <span className="text-slate-300">{chain.join(' → ')}</span>
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-white/10 bg-[#080e1f]/85 p-5 space-y-3">
          <h2 className="text-sm font-semibold text-white">
            Network Single Points of Failure (SPOF)
          </h2>
          {spofQuery.isLoading && <p className="text-xs text-slate-400">Loading SPOF list...</p>}
          <div className="divide-y divide-white/5 text-sm">
            {spofQuery.data?.map((item) => (
              <button
                key={item.node}
                type="button"
                onClick={() => setSelectedSpof(item.node)}
                className={`w-full py-2.5 px-2.5 flex items-center justify-between text-left hover:bg-white/5 rounded-lg transition-colors ${
                  selectedSpof === item.node ? 'bg-white/10' : ''
                }`}
              >
                <span className="font-medium text-white">{item.node}</span>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-slate-400">
                    Blast: {item.blast_radius}
                  </span>
                  <RiskBadge level={item.severity} />
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#080e1f]/85 p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <ShieldCheck className="h-4 w-4 text-emerald-300" />
            <span>Mitigation Guidance {selectedSpof ? `— ${selectedSpof}` : ''}</span>
          </div>
          {mitigationQuery.isLoading && (
            <p className="text-xs text-slate-400">Loading recommendations...</p>
          )}
          {mitigationQuery.data && (
            <ul className="space-y-2 text-sm text-slate-300">
              {mitigationQuery.data.recommendations.map((rec) => (
                <li
                  key={rec}
                  className="rounded-lg border border-white/10 bg-slate-950/65 px-3.5 py-2.5 text-xs"
                >
                  {rec}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

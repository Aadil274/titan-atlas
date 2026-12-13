import { type FormEvent, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MapPin, Search } from 'lucide-react';
import {
  useDependencies,
  useGraphTopology,
  useHiddenDependencies,
  useImpact,
  useNodeDetails,
  useNodes,
} from '../api/atlas';
import { extractApiError } from '../api/client';
import { useRiskExposure } from '../api/titan';
import { EarthGlobe } from '../components/EarthGlobe';
import { RiskBadge } from '../components/RiskBadge';
import { formatCoord } from '../utils/geo';

const QUICK_PICKS = ['ASML', 'TSMC', 'NVIDIA', 'AWS', 'Azure', 'OpenAI', 'Anthropic'];

export default function Atlas() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTerm = searchParams.get('node') || 'TSMC';
  const [inputTerm, setInputTerm] = useState(initialTerm);
  const [activeTerm, setActiveTerm] = useState(initialTerm);

  const nodesQuery = useNodes();
  const graphQuery = useGraphTopology();
  const nodeQuery = useNodeDetails(activeTerm);
  const impactQuery = useImpact(activeTerm);
  const depsQuery = useDependencies(activeTerm);
  const hiddenQuery = useHiddenDependencies(activeTerm);
  const exposureQuery = useRiskExposure(activeTerm);

  const resolvedName = nodeQuery.data?.node ?? null;

  const highlightedNodes = useMemo(() => {
    const set = new Set<string>();
    if (resolvedName) set.add(resolvedName);
    depsQuery.data?.full_dependency_chain.forEach((n) => set.add(n));
    return set;
  }, [resolvedName, depsQuery.data]);

  const impactNodes = useMemo(() => {
    const set = new Set<string>();
    impactQuery.data?.affected_nodes.forEach((n) => set.add(n));
    return set;
  }, [impactQuery.data]);

  const activeEdges = useMemo(() => {
    const set = new Set<string>();
    const impactChain = impactQuery.data?.impact_chain ?? [];
    for (let i = 0; i < impactChain.length - 1; i++) {
      set.add(`${impactChain[i]}->${impactChain[i + 1]}`);
    }
    const depChain = depsQuery.data?.full_dependency_chain ?? [];
    for (let i = 0; i < depChain.length - 1; i++) {
      set.add(`${depChain[i]}->${depChain[i + 1]}`);
    }
    if (resolvedName && nodeQuery.data) {
      for (const edge of nodeQuery.data.dependencies) {
        set.add(`${resolvedName}->${edge.dependency}`);
      }
    }
    return set;
  }, [depsQuery.data, impactQuery.data, nodeQuery.data, resolvedName]);

  function selectEntity(term: string) {
    const trimmed = term.trim();
    if (!trimmed) return;
    setInputTerm(trimmed);
    setActiveTerm(trimmed);
    setSearchParams({ node: trimmed });
  }

  function handleSearch(event: FormEvent) {
    event.preventDefault();
    selectEntity(inputTerm);
  }

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Atlas Geospatial Dependency Explorer
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Rotate Earth, inspect exact entity coordinates, and trace cascading impact &amp; hidden
            dependencies across continents.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={inputTerm}
              onChange={(e) => setInputTerm(e.target.value)}
              placeholder="Search entity or alias (e.g. TSMC, NVIDIA, gcp, open ai)..."
              className="w-full rounded-lg border border-white/15 bg-slate-950/80 pl-9 pr-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
          <select
            aria-label="Jump to entity"
            value={resolvedName ?? ''}
            onChange={(e) => {
              if (e.target.value) selectEntity(e.target.value);
            }}
            className="rounded-lg border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-cyan-400"
          >
            <option value="">All entities ({nodesQuery.data?.length ?? 0})</option>
            {nodesQuery.data?.map((n) => (
              <option key={n.name} value={n.name}>
                {n.name} {n.type ? `(${n.type})` : ''}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-sm font-semibold transition-colors"
          >
            Inspect
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-400 mr-1">Quick fly-to:</span>
          {QUICK_PICKS.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => selectEntity(name)}
              className={`px-2.5 py-1 rounded-md border transition-colors ${
                resolvedName === name
                  ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                  : 'bg-slate-950/70 border-white/10 text-slate-300 hover:border-white/25'
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      </header>

      {graphQuery.isError && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 p-4 text-sm text-rose-200">
          {extractApiError(graphQuery.error)}
        </div>
      )}

      {nodeQuery.isError && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-950/30 p-4 text-sm text-amber-200">
          Entity &ldquo;{activeTerm}&rdquo; could not be resolved:{' '}
          {extractApiError(nodeQuery.error)}
        </div>
      )}

      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7">
          {graphQuery.data ? (
            <EarthGlobe
              nodes={graphQuery.data.nodes}
              edges={graphQuery.data.edges}
              selectedNode={resolvedName}
              highlightedNodes={highlightedNodes}
              impactNodes={impactNodes}
              activeEdges={activeEdges}
              isolateActiveEdges={Boolean(resolvedName)}
              onSelectNode={selectEntity}
              heightClassName="h-[560px]"
            />
          ) : (
            <div className="h-[560px] rounded-2xl border border-white/10 bg-slate-950/60 flex items-center justify-center text-sm text-slate-400">
              Loading Earth topology...
            </div>
          )}
        </div>

        <div className="xl:col-span-5 space-y-4">
          {nodeQuery.data && (
            <div className="rounded-2xl border border-white/10 bg-[#080e1f]/85 backdrop-blur-md p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-cyan-300">
                    {nodeQuery.data.type || 'Entity'}
                  </p>
                  <h2 className="text-2xl font-semibold text-white">{nodeQuery.data.node}</h2>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-cyan-300" />
                      {nodeQuery.data.location ?? 'Global'}
                    </span>
                    <span className="font-mono text-cyan-300 tabular-nums">
                      {formatCoord(nodeQuery.data.lat, nodeQuery.data.lng)}
                    </span>
                  </div>
                </div>
                {impactQuery.data && <RiskBadge level={impactQuery.data.criticality} />}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-xl bg-slate-950/75 border border-white/10 p-3">
                  <p className="text-[11px] text-slate-400">Blast Radius</p>
                  <p className="text-lg font-mono font-semibold text-white tabular-nums">
                    {impactQuery.data?.blast_radius ?? '—'}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-950/75 border border-white/10 p-3">
                  <p className="text-[11px] text-slate-400">Risk Score</p>
                  <p className="text-lg font-mono font-semibold text-white tabular-nums">
                    {impactQuery.data?.risk_score ?? '—'}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-950/75 border border-white/10 p-3">
                  <p className="text-[11px] text-slate-400">Resilience</p>
                  <p className="text-lg font-mono font-semibold text-white tabular-nums">
                    {exposureQuery.data?.resilience_score ?? '—'}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-950/75 border border-white/10 p-3">
                  <p className="text-[11px] text-slate-400">Vulnerability</p>
                  <p className="text-lg font-mono font-semibold text-white">
                    {exposureQuery.data?.vulnerability_level ?? '—'}
                  </p>
                </div>
              </div>

              {impactQuery.data && (
                <div className="space-y-2">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Longest Downstream Impact Chain
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    {impactQuery.data.impact_chain.map((step, idx) => (
                      <span key={step} className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => selectEntity(step)}
                          className="px-2 py-1 rounded bg-rose-500/10 border border-rose-500/30 text-rose-100 hover:border-rose-400"
                        >
                          {step}
                        </button>
                        {idx < impactQuery.data!.impact_chain.length - 1 && (
                          <span className="text-slate-500">→</span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {depsQuery.data && (
                <div className="space-y-2">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Upstream Dependency Chain (Depth {depsQuery.data.depth})
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    {depsQuery.data.full_dependency_chain.map((step, idx) => (
                      <span key={step} className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => selectEntity(step)}
                          className="px-2 py-1 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-200 hover:bg-cyan-500/20"
                        >
                          {step}
                        </button>
                        {idx < depsQuery.data!.full_dependency_chain.length - 1 && (
                          <span className="text-slate-500">→</span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {hiddenQuery.data && hiddenQuery.data.hidden_dependencies.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] uppercase tracking-wider text-amber-300">
                    Hidden Upstream Dependencies
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {hiddenQuery.data.hidden_dependencies.map((dep) => (
                      <button
                        key={dep}
                        type="button"
                        onClick={() => selectEntity(dep)}
                        className="px-2.5 py-1 rounded-md text-xs bg-amber-500/10 border border-amber-500/30 text-amber-200 hover:bg-amber-500/20"
                      >
                        {dep}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {nodeQuery.data && exposureQuery.data && (
            <div className="rounded-2xl border border-white/10 bg-[#080e1f]/85 backdrop-blur-md p-5 space-y-4">
              <h3 className="text-sm font-semibold text-white">Exposure &amp; Mitigations</h3>
              <p className="text-xs text-slate-300">{exposureQuery.data.summary}</p>

              {exposureQuery.data.alternatives.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Alternatives
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {exposureQuery.data.alternatives.map((alt) => (
                      <button
                        key={alt}
                        type="button"
                        onClick={() => selectEntity(alt)}
                        className="px-2.5 py-1 rounded-md text-xs bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 hover:bg-emerald-500/20"
                      >
                        {alt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                {exposureQuery.data.recommendations.map((rec) => (
                  <div
                    key={rec.action}
                    className="rounded-lg border border-white/10 bg-slate-950/60 p-3 text-xs space-y-0.5"
                  >
                    <p className="font-medium text-slate-100">{rec.action}</p>
                    <p className="text-slate-400">{rec.reason}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 border-t border-white/10 pt-3">
                <p className="text-[11px] uppercase tracking-wider text-slate-400">
                  Outgoing Graph Edges ({nodeQuery.data.dependencies.length})
                </p>
                {nodeQuery.data.dependencies.length === 0 ? (
                  <p className="text-xs text-slate-500">No outgoing relationships.</p>
                ) : (
                  <ul className="space-y-1 text-xs">
                    {nodeQuery.data.dependencies.map((edge, idx) => (
                      <li
                        key={`${edge.relationship}-${edge.dependency}-${idx}`}
                        className="flex justify-between gap-2"
                      >
                        <span className="font-mono text-slate-400">{edge.relationship}</span>
                        <button
                          type="button"
                          onClick={() => selectEntity(edge.dependency)}
                          className="text-cyan-300 hover:text-cyan-200 font-medium"
                        >
                          {edge.dependency}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

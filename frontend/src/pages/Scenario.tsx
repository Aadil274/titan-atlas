import { type FormEvent, useMemo, useState } from 'react';
import { Play, Send, Sparkles } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useGraphTopology } from '../api/atlas';
import { extractApiError } from '../api/client';
import {
  type AskTitanResponse,
  type ExecutiveBrief,
  type SimulationData,
  useAskTitan,
  useCompareScenarios,
  useRunScenario,
  useScenarios,
} from '../api/titan';
import { EarthGlobe } from '../components/EarthGlobe';
import { RiskBadge } from '../components/RiskBadge';
import { SimulationResultView } from '../components/SimulationResultView';

const EXAMPLE_PROMPTS = [
  'What happens if NVIDIA fails?',
  'What happens if TSMC and AWS fail?',
  'Why does OpenAI depend on ASML?',
  'What happens if OpenAI loses Azure?',
];

const DEFAULT_COMPARE_NODES = ['ASML', 'TSMC', 'NVIDIA', 'AWS', 'Azure'];

interface RootCauseChain {
  node: string;
  direct_dependencies: string[];
  full_dependency_chain: string[];
  depth: number;
}

export default function Scenario() {
  const [question, setQuestion] = useState('What happens if NVIDIA fails?');
  const [activeSimulation, setActiveSimulation] = useState<{
    simulation: SimulationData;
    brief?: ExecutiveBrief;
    narrative?: string;
  } | null>(null);
  const [askResponse, setAskResponse] = useState<AskTitanResponse | null>(null);

  const graphQuery = useGraphTopology();
  const scenariosQuery = useScenarios();
  const askMutation = useAskTitan();
  const runScenarioMutation = useRunScenario();
  const compareMutation = useCompareScenarios();

  async function submitQuestion(promptText: string) {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    setQuestion(trimmed);
    const data = await askMutation.mutateAsync(trimmed);
    setAskResponse(data);
    if (data.result?.simulation) {
      setActiveSimulation({
        simulation: data.result.simulation,
        brief: data.result.executive_brief,
        narrative: data.narrative,
      });
    } else {
      setActiveSimulation(null);
    }
  }

  function handleAskSubmit(event: FormEvent) {
    event.preventDefault();
    void submitQuestion(question);
  }

  async function handleRunPreset(scenarioId: string) {
    setAskResponse(null);
    const data = await runScenarioMutation.mutateAsync(scenarioId);
    setActiveSimulation({
      simulation: data.simulation,
      brief: data.brief,
    });
  }

  const rootCauseData =
    askResponse?.type === 'root_cause'
      ? (askResponse.dependency_chain as RootCauseChain | undefined)
      : undefined;

  const globeSource =
    activeSimulation?.simulation.source ??
    rootCauseData?.node ??
    askResponse?.results?.[0]?.simulation.source ??
    null;

  const globeImpactNodes = useMemo(() => {
    const set = new Set<string>();
    activeSimulation?.simulation.affected_nodes.forEach((n) => set.add(n));
    askResponse?.results?.forEach((r) => r.simulation.affected_nodes.forEach((n) => set.add(n)));
    return set;
  }, [activeSimulation, askResponse]);

  const globeHighlightNodes = useMemo(() => {
    const set = new Set<string>();
    rootCauseData?.full_dependency_chain.forEach((n) => set.add(n));
    return set;
  }, [rootCauseData]);

  const globeActiveEdges = useMemo(() => {
    const set = new Set<string>();
    const addCascade = (cascade?: Record<string, string[]>) => {
      if (!cascade) return;
      for (const [parent, children] of Object.entries(cascade)) {
        for (const child of children) {
          set.add(`${parent}->${child}`);
        }
      }
    };

    if (activeSimulation) {
      addCascade(activeSimulation.simulation.cascade);
    }
    if (askResponse?.results) {
      for (const sim of askResponse.results) {
        addCascade(sim.simulation.cascade);
      }
    }
    if (rootCauseData?.full_dependency_chain) {
      const chain = rootCauseData.full_dependency_chain;
      for (let i = 0; i < chain.length - 1; i++) {
        set.add(`${chain[i]}->${chain[i + 1]}`);
      }
    }
    return set;
  }, [activeSimulation, askResponse, rootCauseData]);

  const hasQueryResult = Boolean(
    activeSimulation || rootCauseData || askResponse?.results,
  );

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          Titan Geospatial Disruption Simulator
        </h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Run natural-language failure queries or crisis scenarios and watch cascading blast waves
          propagate across Earth.
        </p>
      </header>

      <section className="rounded-2xl border border-white/10 bg-[#080e1f]/85 backdrop-blur-md p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
          <Sparkles className="h-4 w-4" />
          <span>Ask Titan</span>
        </div>

        <form onSubmit={handleAskSubmit} className="flex flex-wrap gap-2">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="What happens if NVIDIA fails?"
            className="flex-1 min-w-[240px] rounded-lg border border-white/15 bg-slate-950/90 px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
          />
          <button
            type="submit"
            disabled={askMutation.isPending}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-slate-950 text-sm font-semibold transition-colors"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{askMutation.isPending ? 'Simulating...' : 'Analyze'}</span>
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5 text-xs">
          {EXAMPLE_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => void submitQuestion(prompt)}
              className="px-2.5 py-1 rounded-md bg-slate-950/80 border border-white/10 text-slate-300 hover:border-cyan-400/50 hover:text-cyan-200 transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      </section>

      {(askMutation.isError || runScenarioMutation.isError) && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 p-4 text-sm text-rose-200">
          {extractApiError(askMutation.error || runScenarioMutation.error)}
        </div>
      )}

      {askResponse?.error && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-950/30 p-4 text-sm text-amber-200">
          {askResponse.error}
        </div>
      )}

      {askResponse?.message && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-950/30 p-4 text-sm text-amber-200">
          {askResponse.message}
        </div>
      )}

      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-6">
          <EarthGlobe
            nodes={graphQuery.data?.nodes ?? []}
            edges={graphQuery.data?.edges ?? []}
            selectedNode={globeSource}
            highlightedNodes={globeHighlightNodes}
            impactNodes={globeImpactNodes}
            activeEdges={globeActiveEdges}
            isolateActiveEdges={hasQueryResult}
            onSelectNode={(name) => void submitQuestion(`What happens if ${name} fails?`)}
            heightClassName="h-[460px]"
          />
        </div>

        <div className="xl:col-span-6 space-y-4">
          {activeSimulation ? (
            <SimulationResultView
              simulation={activeSimulation.simulation}
              brief={activeSimulation.brief}
              narrative={activeSimulation.narrative}
            />
          ) : askResponse?.type === 'multi_failure' && askResponse.results ? (
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-white">
                Multi-Failure Simulation ({askResponse.entities?.join(' + ')})
              </h2>
              {askResponse.results.map((item) => (
                <SimulationResultView
                  key={item.simulation.source}
                  simulation={item.simulation}
                  brief={item.executive_brief}
                />
              ))}
            </div>
          ) : rootCauseData ? (
            <div className="rounded-2xl border border-white/10 bg-[#080e1f]/85 p-5 space-y-3">
              <h2 className="text-sm font-semibold text-white">
                Root-Cause Dependency Chain for {rootCauseData.node} (Depth {rootCauseData.depth})
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {rootCauseData.full_dependency_chain.map((step, idx) => (
                  <span key={step} className="inline-flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded bg-cyan-500/15 border border-cyan-400/30 text-cyan-200">
                      {step}
                    </span>
                    {idx < rootCauseData.full_dependency_chain.length - 1 && (
                      <span className="text-slate-500">→</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-[#080e1f]/75 p-6 text-sm text-slate-400">
              Select a crisis scenario below or ask Titan a failure question to visualize global
              downstream cascade arcs on the 3D Earth.
            </div>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-white/10 bg-[#080e1f]/85 p-5 space-y-3">
          <h2 className="text-sm font-semibold text-white">Predefined Crisis Scenarios</h2>
          {scenariosQuery.isLoading && (
            <p className="text-xs text-slate-400">Loading scenarios...</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {scenariosQuery.data?.map((scenario) => (
              <button
                key={scenario.id}
                type="button"
                onClick={() => void handleRunPreset(scenario.id)}
                disabled={runScenarioMutation.isPending}
                className="text-left rounded-xl border border-white/10 bg-slate-950/75 p-3.5 hover:border-cyan-400/50 transition-colors space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-white">{scenario.name}</span>
                  <Play className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
                </div>
                <p className="text-xs text-slate-400">
                  Epicenter: {scenario.source} · {scenario.event}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#080e1f]/85 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Blast-Radius Benchmark Comparison
              </h2>
              <p className="text-xs text-slate-400">
                Compare cascade impact across core infrastructure providers.
              </p>
            </div>
            <button
              type="button"
              onClick={() => compareMutation.mutate(DEFAULT_COMPARE_NODES)}
              disabled={compareMutation.isPending}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium text-white"
            >
              {compareMutation.isPending ? 'Comparing...' : 'Run Benchmark'}
            </button>
          </div>

          {compareMutation.data && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <span>Highest risk scenario:</span>
                <strong className="text-amber-300">
                  {compareMutation.data.highest_risk_scenario}
                </strong>
                <RiskBadge
                  level={
                    compareMutation.data.comparison.find(
                      (c) => c.node === compareMutation.data?.highest_risk_scenario,
                    )?.severity
                  }
                />
              </div>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={compareMutation.data.comparison}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="node" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#050a18',
                        borderColor: '#334155',
                        borderRadius: '0.75rem',
                        fontSize: '12px',
                      }}
                    />
                    <Bar
                      dataKey="blast_radius"
                      name="Blast Radius"
                      fill="#38bdf8"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

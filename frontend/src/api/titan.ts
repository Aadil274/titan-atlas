import { useMutation, useQuery } from '@tanstack/react-query';
import { apiClient } from './client';
import type { PortfolioHotspots, RankingEntry } from './atlas';

export interface ScenarioDefinition {
  id: string;
  name: string;
  source: string;
  event: string;
}

export interface SimulationTimeline {
  day_0?: string[];
  day_7?: string[];
  day_30?: string[];
}

export interface SimulationData {
  scenario?: string;
  event: string;
  source: string;
  severity: string;
  blast_radius: number;
  affected_nodes: string[];
  cascade: Record<string, string[]>;
  timeline: SimulationTimeline;
}

export interface ExecutiveBrief {
  title: string;
  severity: string;
  primary_bottleneck: string;
  affected_industries: string[];
  most_exposed_entities: string[];
  summary: string;
  key_findings: string[];
  recommendation: string;
}

export interface DynamicSimulationResponse {
  simulation: SimulationData;
  executive_brief: ExecutiveBrief;
}

export interface AskTitanResponse {
  question: string;
  type?: string;
  entity?: string;
  target?: string;
  entities?: string[];
  result?: DynamicSimulationResponse;
  results?: DynamicSimulationResponse[];
  narrative?: string;
  dependency_chain?: unknown;
  message?: string;
  error?: string;
}

export interface SpofItem {
  node: string;
  blast_radius: number;
  severity: string;
}

export interface RiskExposureReport {
  node: string;
  summary: string;
  primary_hidden_risk: string | null;
  direct_dependency: string | null;
  hidden_dependencies: string[];
  resilience_score: number;
  vulnerability_score: number;
  vulnerability_level: string;
  risk_level: string;
  alternatives: string[];
  recommendations: { action: string; reason: string }[];
}

export const fetchScenarios = async (): Promise<ScenarioDefinition[]> => {
  const { data } = await apiClient.get<ScenarioDefinition[]>('/titan/scenarios');
  return data;
};

export const runScenario = async (scenarioId: string): Promise<SimulationData> => {
  const { data } = await apiClient.post<SimulationData>(
    `/titan/scenario/${encodeURIComponent(scenarioId)}`,
  );
  return data;
};

export const askTitan = async (question: string): Promise<AskTitanResponse> => {
  const { data } = await apiClient.post<AskTitanResponse>('/titan/ask', { question });
  return data;
};

export const analyzeNode = async (nodeName: string): Promise<DynamicSimulationResponse> => {
  const { data } = await apiClient.post<DynamicSimulationResponse>(
    `/titan/analyze/${encodeURIComponent(nodeName)}`,
  );
  return data;
};

export const analyzePortfolio = async (nodes: string[]): Promise<PortfolioHotspots> => {
  const { data } = await apiClient.post<PortfolioHotspots>('/titan/portfolio', nodes);
  return data;
};

export const fetchSpof = async (): Promise<SpofItem[]> => {
  const { data } = await apiClient.get<SpofItem[]>('/titan/resilience/spof');
  return data;
};

export const fetchRiskExposure = async (nodeName: string): Promise<RiskExposureReport> => {
  const { data } = await apiClient.get<RiskExposureReport>(
    `/titan/risk/${encodeURIComponent(nodeName)}`,
  );
  return data;
};

export interface ScenarioComparisonResponse {
  highest_risk_scenario: string | null;
  comparison: {
    node: string;
    blast_radius: number;
    severity: string;
  }[];
}

export interface MitigationResponse {
  node: string;
  recommendations: string[];
}

export const fetchRankings = async (): Promise<{ rankings: RankingEntry[] }> => {
  const { data } = await apiClient.get<{ rankings: RankingEntry[] }>('/titan/rankings');
  return data;
};

export const fetchScenarioReport = async (scenarioId: string): Promise<ExecutiveBrief> => {
  const { data } = await apiClient.get<ExecutiveBrief>(
    `/reports/scenario/${encodeURIComponent(scenarioId)}`,
  );
  return data;
};

export const compareScenarios = async (nodes: string[]): Promise<ScenarioComparisonResponse> => {
  const { data } = await apiClient.post<ScenarioComparisonResponse>('/titan/compare', nodes);
  return data;
};

export const fetchMitigation = async (nodeName: string): Promise<MitigationResponse> => {
  const { data } = await apiClient.get<MitigationResponse>(
    `/titan/resilience/recommend/${encodeURIComponent(nodeName)}`,
  );
  return data;
};

export function useScenarios() {
  return useQuery({
    queryKey: ['titan', 'scenarios'],
    queryFn: fetchScenarios,
  });
}

export function useRiskExposure(nodeName: string | null) {
  return useQuery({
    queryKey: ['titan', 'risk', nodeName],
    queryFn: () => fetchRiskExposure(nodeName!),
    enabled: Boolean(nodeName),
  });
}

export function useSpof() {
  return useQuery({
    queryKey: ['titan', 'spof'],
    queryFn: fetchSpof,
  });
}

export function useMitigation(nodeName: string | null) {
  return useQuery({
    queryKey: ['titan', 'mitigation', nodeName],
    queryFn: () => fetchMitigation(nodeName!),
    enabled: Boolean(nodeName),
  });
}

export function useAskTitan() {
  return useMutation({
    mutationFn: askTitan,
  });
}

export function useRunScenario() {
  return useMutation({
    mutationFn: async (scenarioId: string) => {
      const [simulation, brief] = await Promise.all([
        runScenario(scenarioId),
        fetchScenarioReport(scenarioId),
      ]);
      return { simulation, brief };
    },
  });
}

export function useCompareScenarios() {
  return useMutation({
    mutationFn: compareScenarios,
  });
}

export function useAnalyzePortfolio() {
  return useMutation({
    mutationFn: analyzePortfolio,
  });
}

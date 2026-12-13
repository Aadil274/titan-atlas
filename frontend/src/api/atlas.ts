import { useQuery } from '@tanstack/react-query';
import { apiClient } from './client';

export interface HealthResponse {
  status: 'ok' | 'degraded';
  database: string;
  detail?: string;
  llm_configured?: boolean;
  llm_model?: string;
}

export interface NodeSummary {
  name: string;
  type: string | null;
  lat: number | null;
  lng: number | null;
  location: string | null;
}

export interface GraphNode {
  id: string;
  name: string;
  type: string | null;
  aliases: string[];
  lat: number | null;
  lng: number | null;
  location: string | null;
}

export interface GraphEdge {
  source: string;
  target: string;
  relationship: string;
}

export interface GraphTopologyResponse {
  nodes: GraphNode[];
  edges: GraphEdge[];
  total_nodes: number;
  total_edges: number;
}

export interface NodeDependencyItem {
  relationship: string;
  dependency: string;
}

export interface NodeDetailResponse {
  node: string;
  type: string | null;
  lat: number | null;
  lng: number | null;
  location: string | null;
  dependencies: NodeDependencyItem[];
}

export interface ImpactResponse {
  source: string;
  impact_chain: string[];
  affected_nodes: string[];
  blast_radius: number;
  risk_score: number;
  criticality: string;
}

export interface DependencyChainResponse {
  node: string;
  direct_dependencies: string[];
  full_dependency_chain: string[];
  depth: number;
}

export interface HiddenDependencyResponse {
  node: string;
  direct_dependency: string | null;
  hidden_dependencies: string[];
  dependency_depth: number;
}

export interface CriticalNode {
  node: string;
  blast_radius: number;
  risk_score: number;
  criticality: string;
}

export interface NetworkSummary {
  network_health: string;
  highest_risk_node: string;
  highest_risk_score: number;
  average_resilience: number;
  critical_nodes: string[];
  total_nodes: number;
  executive_summary: string;
}

export interface RankingEntry {
  rank: number;
  node: string;
  resilience_score: number;
  risk_level: string;
  blast_radius: number;
}

export interface PortfolioHotspots {
  portfolio: string[];
  portfolio_risk: string;
  concentration_score: number;
  shared_dependencies: string[];
  single_points_of_failure: string[];
  dependency_chains: Record<string, string[]>;
}

export interface DashboardResponse {
  network_summary: NetworkSummary;
  critical_nodes: CriticalNode[];
  systemic_rankings: RankingEntry[];
  portfolio_hotspots: PortfolioHotspots;
}

export const fetchHealth = async (): Promise<HealthResponse> => {
  const { data } = await apiClient.get<HealthResponse>('/health');
  return data;
};

export const fetchNodes = async (): Promise<NodeSummary[]> => {
  const { data } = await apiClient.get<NodeSummary[]>('/atlas/nodes');
  return data;
};

export const fetchGraphTopology = async (): Promise<GraphTopologyResponse> => {
  const { data } = await apiClient.get<GraphTopologyResponse>('/atlas/graph');
  return data;
};

export const fetchNodeDetails = async (searchTerm: string): Promise<NodeDetailResponse> => {
  const { data } = await apiClient.get<NodeDetailResponse>(
    `/atlas/node/${encodeURIComponent(searchTerm)}`,
  );
  return data;
};

export const fetchImpact = async (searchTerm: string): Promise<ImpactResponse> => {
  const { data } = await apiClient.get<ImpactResponse>(
    `/atlas/impact/${encodeURIComponent(searchTerm)}`,
  );
  return data;
};

export const fetchDependencies = async (searchTerm: string): Promise<DependencyChainResponse> => {
  const { data } = await apiClient.get<DependencyChainResponse>(
    `/atlas/dependencies/${encodeURIComponent(searchTerm)}`,
  );
  return data;
};

export const fetchHiddenDependencies = async (
  searchTerm: string,
): Promise<HiddenDependencyResponse> => {
  const { data } = await apiClient.get<HiddenDependencyResponse>(
    `/atlas/hidden/${encodeURIComponent(searchTerm)}`,
  );
  return data;
};

export const fetchCriticalNodes = async (): Promise<CriticalNode[]> => {
  const { data } = await apiClient.get<CriticalNode[]>('/atlas/critical');
  return data;
};

export const fetchDashboard = async (): Promise<DashboardResponse> => {
  const { data } = await apiClient.get<DashboardResponse>('/atlas/dashboard');
  return data;
};

export const fetchNetworkSummary = async (): Promise<NetworkSummary> => {
  const { data } = await apiClient.get<NetworkSummary>('/atlas/network-summary');
  return data;
};

export function useHealth() {
  return useQuery({
    queryKey: ['health'],
    queryFn: fetchHealth,
    retry: 1,
    refetchInterval: 30000,
  });
}

export function useDashboard() {
  return useQuery({
    queryKey: ['atlas', 'dashboard'],
    queryFn: fetchDashboard,
  });
}

export function useNodes() {
  return useQuery({
    queryKey: ['atlas', 'nodes'],
    queryFn: fetchNodes,
  });
}

export function useGraphTopology() {
  return useQuery({
    queryKey: ['atlas', 'graph'],
    queryFn: fetchGraphTopology,
  });
}

export function useNodeDetails(searchTerm: string | null) {
  return useQuery({
    queryKey: ['atlas', 'node', searchTerm],
    queryFn: () => fetchNodeDetails(searchTerm!),
    enabled: Boolean(searchTerm),
  });
}

export function useImpact(searchTerm: string | null) {
  return useQuery({
    queryKey: ['atlas', 'impact', searchTerm],
    queryFn: () => fetchImpact(searchTerm!),
    enabled: Boolean(searchTerm),
  });
}

export function useDependencies(searchTerm: string | null) {
  return useQuery({
    queryKey: ['atlas', 'dependencies', searchTerm],
    queryFn: () => fetchDependencies(searchTerm!),
    enabled: Boolean(searchTerm),
  });
}

export function useHiddenDependencies(searchTerm: string | null) {
  return useQuery({
    queryKey: ['atlas', 'hidden', searchTerm],
    queryFn: () => fetchHiddenDependencies(searchTerm!),
    enabled: Boolean(searchTerm),
  });
}

export function useNetworkSummary() {
  return useQuery({
    queryKey: ['atlas', 'network-summary'],
    queryFn: fetchNetworkSummary,
  });
}

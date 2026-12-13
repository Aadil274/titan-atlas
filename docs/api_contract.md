# Titan Atlas API Contract

Base URL (local dev): `http://localhost:8000`

## System & Health

- `GET /` — Returns `{"status": "running"}`.
- `GET /health` — Verifies Neo4j connectivity. Returns `200` `{"status": "ok", "database": "connected"}` or `503` `{"status": "degraded", "database": "unreachable"}`.

## Atlas (Dependency & Risk Intelligence)

- `GET /atlas/nodes` — Returns `[{ "name": str, "type": str | null }]` for all named nodes.
- `GET /atlas/graph` — Returns `{ "nodes": [{ "id": str, "name": str, "type": str | null, "aliases": str[] }], "edges": [{ "source": str, "target": str, "relationship": str }], "total_nodes": int, "total_edges": int }`.
- `GET /atlas/node/{search_term}` — Resolves node by name or alias and returns direct outgoing relationships (`404` if not found).
- `GET /atlas/impact/{search_term}` — Computes blast radius, longest impact chain, affected nodes, risk score, and criticality (`404` if not found).
- `GET /atlas/dependencies/{search_term}` — Traces upstream `DEPENDS_ON` chain (`404` if not found).
- `GET /atlas/hidden/{search_term}` — Identifies indirect/hidden upstream dependencies (`404` if not found).
- `GET /atlas/critical` — Lists critical nodes ordered by risk score.
- `GET /atlas/dashboard` — Returns `{ "network_summary", "critical_nodes", "systemic_rankings", "portfolio_hotspots" }`.
- `GET /atlas/network-summary` — Returns network health, highest-risk node, average resilience, and executive summary.

## Titan (Simulation & Intelligence)

- `GET /titan/scenarios` — Lists predefined disruption scenarios (`taiwan-crisis`, `cloud-outage`, `azure-outage`, `ai-compute-shortage`).
- `POST /titan/scenario/{scenario_id}` — Runs a predefined scenario (`404` if unknown).
- `POST /titan/ask` — Accepts either query `?question=...` or JSON body `{"question": "..."}` (`422` if blank). Dispatches to failure, multi-failure, root-cause, or dependency-failure flows.
- `POST /titan/analyze/{node_name}` — Runs dynamic cascade simulation and executive brief (`404` if not found).
- `GET /titan/compare?original=...&alternative=...` — Counterfactual risk comparison.
- `POST /titan/compare` — Body `list[str]`; compares disruption severity across multiple nodes.
- `POST /titan/portfolio` — Body `list[str]`; calculates portfolio concentration score, shared dependencies, and single points of failure.
- `GET /titan/rankings` — Network-wide resilience rankings.
- `GET /titan/resilience/spof` — Identifies single points of failure.
- `GET /titan/resilience/recommend/{node_name}` — Mitigation suggestions for a node.
- `GET /titan/resilience/score/{node_name}` — Resilience score for a node (`404` if not found).
- `GET /titan/recommend/{node_name}` — Strategic recommendations (`404` if not found).
- `GET /titan/alternatives/{node_name}` — Alternative suppliers/providers (`404` if not found).
- `GET /titan/hidden/{node_name}` — Hidden upstream dependencies (`404` if not found).
- `GET /titan/risk/{node_name}` — Full risk exposure report (`404` if not found).
- `GET /titan/compare-risk?node1=...&node2=...` — Comparative risk report between two nodes.
- `GET /titan/vulnerability/{node_name}` — Vulnerability score for a node (`404` if not found).
- `GET /titan/systemic-risk/{node_name}` — Systemic risk score and level (`404` if not found).

## Reports

- `GET /reports/scenario/{scenario_id}` — Generates an executive brief for a predefined scenario.

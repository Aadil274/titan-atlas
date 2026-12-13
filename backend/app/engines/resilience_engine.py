from app.ai.alternative_engine import get_alternatives
from app.engines.atlas_engine import analyze_impact
from app.engines.critical_node_engine import get_critical_nodes
from app.engines.dependency_engine import get_dependency_chain
from app.repositories import node_repository


def find_single_points_of_failure():
    """Return top network single points of failure ranked by downstream blast radius."""
    critical = get_critical_nodes()
    results = []

    for item in critical:
        blast_radius = item.get("blast_radius", 0)
        if blast_radius <= 0:
            continue

        if blast_radius >= 5:
            severity = "HIGH"
        elif blast_radius >= 3:
            severity = "MEDIUM"
        else:
            severity = "LOW"

        results.append({
            "node": item["node"],
            "blast_radius": blast_radius,
            "severity": severity,
        })

    results.sort(key=lambda x: x["blast_radius"], reverse=True)
    return results[:10]


def recommend_mitigation(node_name: str):
    """Build dynamic, graph-derived mitigation guidance for any entity in Neo4j."""
    node = node_repository.find_by_term(node_name)
    if not node:
        return None

    canonical_name = node["name"]
    impact = analyze_impact(canonical_name)
    deps = get_dependency_chain(canonical_name)
    alts = get_alternatives(canonical_name).get("alternatives", [])

    blast_radius = impact.get("blast_radius", 0) if impact and "error" not in impact else 0
    chain = deps.get("full_dependency_chain", []) if deps else []
    upstream_deps = chain[1:]
    location = node.get("location")

    recommendations: list[str] = []

    if alts:
        top_alts = ", ".join(alts[:3])
        recommendations.append(
            f"Qualify and distribute workloads across peer alternatives ({top_alts}) to reduce {canonical_name} lock-in."
        )
    elif blast_radius >= 5:
        recommendations.append(
            f"No direct peer substitute exists in the current graph for {canonical_name}; maintain strategic inventory buffers and multi-month continuity contracts."
        )

    if blast_radius >= 5:
        recommendations.append(
            f"Isolate cascading blast radius ({blast_radius} downstream entities) via regional failover and decoupled capacity tiers."
        )
    elif blast_radius >= 1:
        recommendations.append(
            f"Monitor downstream exposure across {blast_radius} dependent entity(ies) and pre-stage failover routing."
        )

    if len(upstream_deps) >= 2:
        recommendations.append(
            f"Audit multi-tier upstream bottleneck path ({' -> '.join(chain)})—especially deep dependency {upstream_deps[-1]}."
        )
    elif len(upstream_deps) == 1:
        recommendations.append(
            f"Establish secondary sourcing beyond direct dependency {upstream_deps[0]}."
        )

    if location:
        recommendations.append(
            f"Mitigate geographic concentration around {location} with cross-region redundancy."
        )

    if not recommendations:
        recommendations.append(
            f"Maintain baseline telemetry monitoring for {canonical_name}; current structural exposure is low."
        )

    return {
        "node": canonical_name,
        "recommendations": recommendations,
    }

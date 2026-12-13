from app.ai.alternative_engine import get_alternatives
from app.ai.llm_client import generate_json, is_llm_configured
from app.database.neo4j import neo4j_conn

LABEL_TO_INDUSTRY = {
    "Semiconductor": "Semiconductors",
    "CloudProvider": "Cloud Computing",
    "AICompany": "Artificial Intelligence",
    "TechCompany": "Technology Platforms",
    "Country": "Sovereign Geographies",
}


def _resolve_industries(node_names: list[str]) -> list[str]:
    if not node_names:
        return []

    query = """
    MATCH (n)
    WHERE n.name IN $names
    RETURN DISTINCT labels(n)[0] AS label
    """
    with neo4j_conn.driver.session() as session:
        records = session.run(query, names=node_names)
        industries = []
        for record in records:
            label = record["label"]
            mapped = LABEL_TO_INDUSTRY.get(label, label)
            if mapped and mapped not in industries:
                industries.append(mapped)
        return industries


def generate_brief(simulation_result: dict) -> dict:
    """Build a dynamic, graph-grounded executive risk brief (enhanced via Gemini if configured)."""
    scenario = simulation_result["scenario"]
    severity = simulation_result["severity"]
    source = simulation_result["source"]
    affected_nodes = simulation_result.get("affected_nodes", [])
    timeline = simulation_result.get("timeline", {})

    day_0 = timeline.get("day_0", [])
    day_7 = timeline.get("day_7", [])
    day_30 = timeline.get("day_30", [])

    industries = _resolve_industries(affected_nodes)
    alternatives = get_alternatives(source).get("alternatives", [])

    findings = []
    if day_0:
        findings.append(f"Immediate impact on: {', '.join(day_0)}")
    if day_7:
        findings.append(f"Secondary impacts within 7 days: {', '.join(day_7)}")
    if day_30:
        findings.append(f"Long-term impacts within 30 days: {', '.join(day_30)}")
    if not findings:
        findings.append(f"Impact remains contained at {source} with no downstream cascade.")

    most_exposed = (day_0 + day_7 + day_30)[:5]

    if alternatives:
        alt_list = ", ".join(alternatives[:3])
        recommendation = (
            f"Shift or split capacity from {source} toward peer alternatives ({alt_list}) "
            f"to shield {', '.join(most_exposed[:3]) or 'downstream operations'}."
        )
    elif affected_nodes:
        recommendation = (
            f"No direct peer substitute exists for {source} in the tracked graph; pre-stage "
            f"inventory buffers and contractual failover for {len(affected_nodes)} dependent entities."
        )
    else:
        recommendation = f"Continue telemetry monitoring on {source}; downstream blast radius is zero."

    summary = (
        f"A disruption at {source} affects {len(affected_nodes)} downstream entity(ies) across "
        f"{', '.join(industries) if industries else 'the network'} ({severity} severity)."
    )

    if is_llm_configured():
        llm_brief = generate_json(
            (
                f"Scenario: {scenario}\nSource: {source}\nSeverity: {severity}\n"
                f"Affected Nodes ({len(affected_nodes)}): {affected_nodes}\n"
                f"Affected Industries: {industries}\nTimeline: {timeline}\n"
                f"Peer Alternatives in Graph: {alternatives}\n\n"
                'Return strict JSON with keys "summary" (1-2 sentences) and "recommendation" (1 actionable sentence) '
                "strictly referencing only the provided entities."
            ),
            system_instruction="You are an executive supply-chain risk advisor. Respond with JSON only.",
        )
        if llm_brief:
            if isinstance(llm_brief.get("summary"), str) and llm_brief["summary"].strip():
                summary = llm_brief["summary"].strip()
            if isinstance(llm_brief.get("recommendation"), str) and llm_brief["recommendation"].strip():
                recommendation = llm_brief["recommendation"].strip()

    return {
        "title": scenario,
        "severity": severity,
        "primary_bottleneck": source,
        "affected_industries": industries,
        "most_exposed_entities": most_exposed,
        "summary": summary,
        "key_findings": findings,
        "recommendation": recommendation,
    }

from app.ai.alternative_engine import get_alternatives
from app.ai.narrative_engine import generate_narrative
from app.ai.reasoning_engine import analyze_question
from app.ai.recommendation_engine import generate_recommendations
from app.engines.comparative_risk_engine import compare_risk
from app.engines.resilience_engine import (
    find_single_points_of_failure,
    recommend_mitigation,
)
from app.engines.risk_exposure_engine import generate_risk_exposure_report
from app.engines.vulnerability_engine import calculate_vulnerability
from app.services.simulation_service import (
    simulate_multi_failure,
    simulate_node_failure,
    trace_root_cause,
)


def answer_titan_question(question: str) -> dict:
    """Analyze a natural-language question and dispatch to simulation/root-cause engines."""
    analysis = analyze_question(question)
    query_type = analysis["query_type"]
    entities = analysis["entities"]

    if not entities:
        return {"question": question, "error": "No known entity found"}

    if query_type == "failure":
        entity = entities[0]
        result = simulate_node_failure(entity)
        narrative = generate_narrative(result["simulation"])
        return {
            "question": question,
            "type": "failure",
            "entity": entity,
            "result": result,
            "narrative": narrative,
        }

    if query_type == "multi_failure":
        return {
            "question": question,
            "type": "multi_failure",
            "entities": entities,
            "results": simulate_multi_failure(entities),
        }

    if query_type == "root_cause":
        entity = entities[0]
        return {
            "question": question,
            "type": "root_cause",
            "entity": entity,
            "dependency_chain": trace_root_cause(entity),
        }

    if query_type == "dependency_failure":
        if len(entities) < 2:
            return {"question": question, "error": "Dependency target not found"}
        dependency = entities[-1]
        result = simulate_node_failure(dependency)
        narrative = generate_narrative(result["simulation"])
        return {
            "question": question,
            "type": "dependency_failure",
            "target": dependency,
            "result": result,
            "narrative": narrative,
        }

    return {
        "question": question,
        "type": "unknown",
        "message": "Unable to understand question.",
    }


def get_spof_analysis():
    return find_single_points_of_failure()


def get_mitigation(node_name: str):
    return recommend_mitigation(node_name)


def get_recommendations(node_name: str):
    return generate_recommendations(node_name)


def get_node_alternatives(node_name: str):
    return get_alternatives(node_name)


def get_risk_exposure(node_name: str):
    return generate_risk_exposure_report(node_name)


def compare_entity_risk(node1: str, node2: str):
    return compare_risk(node1, node2)


def get_vulnerability(node_name: str):
    return calculate_vulnerability(node_name)

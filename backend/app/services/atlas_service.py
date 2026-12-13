from app.engines.atlas_engine import analyze_impact
from app.engines.critical_node_engine import get_critical_nodes
from app.engines.dependency_engine import get_dependency_chain
from app.engines.hidden_dependency_engine import find_hidden_dependencies
from app.engines.network_summary_engine import generate_network_summary
from app.engines.resilience_score_engine import calculate_resilience_score
from app.engines.risk_ranking_engine import generate_network_ranking
from app.engines.systemic_risk_engine import calculate_systemic_risk


def get_node_impact(node: str):
    return analyze_impact(node)


def get_node_dependencies(node: str):
    return get_dependency_chain(node)


def get_hidden_dependencies(node: str):
    return find_hidden_dependencies(node)


def get_systemic_risk(node: str):
    return calculate_systemic_risk(node)


def get_resilience(node: str):
    return calculate_resilience_score(node)


def get_rankings():
    return generate_network_ranking()


def get_critical_nodes_service():
    return get_critical_nodes()


def get_network_summary():
    return generate_network_summary()

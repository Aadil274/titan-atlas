from app.engines.counterfactual_engine import compare_failure_risk
from app.engines.multi_simulation_engine import run_multi_simulation
from app.engines.root_cause_engine import explain_dependency
from app.engines.scenario_comparison_engine import compare_scenarios
from app.engines.titan_engine import run_dynamic_simulation
from app.repositories import scenario_repository
from app.simulation.scenario_engine import run_scenario


def list_scenarios() -> list[dict]:
    """Return all predefined simulation scenarios."""
    return scenario_repository.list_scenarios()


def execute_scenario(scenario_id: str):
    return run_scenario(scenario_id)


def simulate_node_failure(node_name: str):
    return run_dynamic_simulation(node_name)


def simulate_multi_failure(nodes: list[str]):
    return run_multi_simulation(nodes)


def compare_node_scenarios(nodes: list[str]):
    return compare_scenarios(nodes)


def compare_alternative(original: str, alternative: str):
    return compare_failure_risk(original, alternative)


def trace_root_cause(node_name: str):
    return explain_dependency(node_name)

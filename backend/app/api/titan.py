from fastapi import APIRouter, Body, HTTPException, Query
from pydantic import BaseModel

from app.services import analysis_service, atlas_service, portfolio_service, simulation_service

router = APIRouter(prefix="/titan", tags=["Titan"])


class AskRequest(BaseModel):
    question: str


def _require_result(result, detail: str = "Node not found"):
    if not result:
        raise HTTPException(status_code=404, detail=detail)
    if isinstance(result, dict) and "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result


@router.get("/scenarios")
def list_scenarios():
    return simulation_service.list_scenarios()


@router.post("/scenario/{scenario_id}")
def execute_scenario(scenario_id: str):
    return _require_result(
        simulation_service.execute_scenario(scenario_id),
        detail="Scenario not found",
    )


@router.post("/ask")
def ask_titan(
    question: str | None = Query(default=None),
    payload: AskRequest | None = Body(default=None),
):
    resolved_question = (payload.question if payload else question) or ""
    if not resolved_question.strip():
        raise HTTPException(status_code=422, detail="Question is required")
    return analysis_service.answer_titan_question(resolved_question)


@router.post("/analyze/{node_name}")
def analyze_node(node_name: str):
    return _require_result(simulation_service.simulate_node_failure(node_name))


@router.get("/compare")
def compare_nodes(original: str, alternative: str):
    return _require_result(simulation_service.compare_alternative(original, alternative))


@router.get("/resilience/spof")
def spof_analysis():
    return analysis_service.get_spof_analysis()


@router.get("/resilience/recommend/{node_name}")
def mitigation(node_name: str):
    return _require_result(analysis_service.get_mitigation(node_name))


@router.get("/resilience/score/{node_name}")
def resilience_score(node_name: str):
    return _require_result(atlas_service.get_resilience(node_name))


@router.get("/recommend/{node_name}")
def recommend(node_name: str):
    return _require_result(analysis_service.get_recommendations(node_name))


@router.get("/alternatives/{node_name}")
def alternatives(node_name: str):
    return _require_result(analysis_service.get_node_alternatives(node_name))


@router.get("/hidden/{node_name}")
def hidden_dependencies(node_name: str):
    return _require_result(atlas_service.get_hidden_dependencies(node_name))


@router.get("/risk/{node_name}")
def risk_report(node_name: str):
    return _require_result(analysis_service.get_risk_exposure(node_name))


@router.get("/compare-risk")
def compare_entities(node1: str, node2: str):
    return _require_result(analysis_service.compare_entity_risk(node1, node2))


@router.get("/rankings")
def network_rankings():
    return atlas_service.get_rankings()


@router.get("/vulnerability/{node_name}")
def vulnerability(node_name: str):
    return _require_result(analysis_service.get_vulnerability(node_name))


@router.post("/portfolio")
def portfolio_analysis(nodes: list[str]):
    return portfolio_service.analyze(nodes)


@router.post("/compare")
def compare(nodes: list[str]):
    return simulation_service.compare_node_scenarios(nodes)


@router.get("/systemic-risk/{node_name}")
def systemic_risk(node_name: str):
    return _require_result(atlas_service.get_systemic_risk(node_name))

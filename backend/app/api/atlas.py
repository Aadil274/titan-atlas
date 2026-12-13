from fastapi import APIRouter, HTTPException

from app.models.graph import GraphTopologyResponse, NodeSummary
from app.services import atlas_service, dashboard_service, graph_service

router = APIRouter(prefix="/atlas", tags=["Atlas"])


def validate_result(result):
    if not result:
        raise HTTPException(status_code=404, detail="Node not found")

    if isinstance(result, dict) and "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])

    return result


@router.get("/nodes", response_model=list[NodeSummary])
def list_nodes():
    return graph_service.list_nodes()


@router.get("/graph", response_model=GraphTopologyResponse)
def graph_topology():
    return graph_service.get_graph_topology()


@router.get("/node/{search_term}")
def get_node(search_term: str):
    return validate_result(graph_service.get_node_details(search_term))


@router.get("/impact/{search_term}")
def get_impact(search_term: str):
    return validate_result(atlas_service.get_node_impact(search_term))


@router.get("/dependencies/{search_term}")
def dependencies(search_term: str):
    return validate_result(atlas_service.get_node_dependencies(search_term))


@router.get("/hidden/{search_term}")
def hidden_dependencies(search_term: str):
    return validate_result(atlas_service.get_hidden_dependencies(search_term))


@router.get("/critical")
def critical_nodes():
    return atlas_service.get_critical_nodes_service()


@router.get("/dashboard")
def dashboard():
    return dashboard_service.get_dashboard()


@router.get("/network-summary")
def network_summary():
    return atlas_service.get_network_summary()

from pydantic import BaseModel


class DashboardResponse(BaseModel):
    network_summary: dict
    critical_nodes: list
    systemic_rankings: list
    portfolio_hotspots: dict
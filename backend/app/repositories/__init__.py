from app.repositories.dashboard_repository import DashboardRepository
from app.repositories.dependency_repository import DependencyRepository
from app.repositories.graph_repository import GraphRepository
from app.repositories.impact_repository import ImpactRepository
from app.repositories.node_repository import NodeRepository
from app.repositories.portfolio_repository import PortfolioRepository
from app.repositories.scenario_repository import ScenarioRepository

node_repository = NodeRepository()
graph_repository = GraphRepository()
impact_repository = ImpactRepository()
dependency_repository = DependencyRepository()
portfolio_repository = PortfolioRepository()
dashboard_repository = DashboardRepository()
scenario_repository = ScenarioRepository()

__all__ = [
    "node_repository",
    "graph_repository",
    "impact_repository",
    "dependency_repository",
    "portfolio_repository",
    "dashboard_repository",
    "scenario_repository",
]

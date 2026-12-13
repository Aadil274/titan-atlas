from pydantic import BaseModel


class PortfolioNode(BaseModel):
    node: str
    resilience_score: int
    risk_level: str


class PortfolioResponse(BaseModel):
    portfolio_score: float
    highest_risk_node: str
    nodes: list[PortfolioNode]
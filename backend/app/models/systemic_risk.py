from pydantic import BaseModel


class SystemicRiskResponse(BaseModel):
    node: str
    systemic_risk_score: int
    risk_level: str
    blast_radius: int
    dependency_depth: int
    hidden_dependencies: list[str]
    
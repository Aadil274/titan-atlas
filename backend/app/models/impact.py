from pydantic import BaseModel


class ImpactResponse(BaseModel):
    node: str
    blast_radius: int
    impact_chain: list[str]
    risk_score: int
    criticality: str
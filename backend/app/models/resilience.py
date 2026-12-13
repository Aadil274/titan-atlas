from pydantic import BaseModel


class ResilienceResponse(BaseModel):
    node: str
    resilience_score: int
    risk_level: str
    blast_radius: int
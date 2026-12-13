from pydantic import BaseModel


class GraphNode(BaseModel):
    id: str
    name: str
    type: str | None = None
    aliases: list[str] = []
    lat: float | None = None
    lng: float | None = None
    location: str | None = None


class GraphEdge(BaseModel):
    source: str
    target: str
    relationship: str


class GraphTopologyResponse(BaseModel):
    nodes: list[GraphNode]
    edges: list[GraphEdge]
    total_nodes: int
    total_edges: int


class NodeSummary(BaseModel):
    name: str
    type: str | None = None
    lat: float | None = None
    lng: float | None = None
    location: str | None = None

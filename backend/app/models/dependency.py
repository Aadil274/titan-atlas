from pydantic import BaseModel


class DependencyResponse(BaseModel):
    node: str
    full_dependency_chain: list[str]
    
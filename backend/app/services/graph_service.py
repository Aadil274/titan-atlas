from app.repositories import graph_repository, node_repository


def get_node_details(search_term: str) -> dict | None:
    """Resolve a node and attach its outgoing dependencies."""
    node = node_repository.find_by_term(search_term)
    if not node:
        return None
    return {
        "node": node["name"],
        "type": node["type"],
        "lat": node.get("lat"),
        "lng": node.get("lng"),
        "location": node.get("location"),
        "dependencies": node_repository.get_direct_dependencies(node["name"]),
    }


def list_nodes() -> list[dict]:
    """List all named nodes with their types."""
    return node_repository.list_nodes()


def get_graph_topology() -> dict:
    """Return full graph nodes and edges for visualization."""
    return graph_repository.get_topology()

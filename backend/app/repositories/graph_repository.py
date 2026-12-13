from app.repositories.base_repository import BaseRepository


class GraphRepository(BaseRepository):
    """Repository for whole-graph topology and aggregate counts."""

    def get_topology(self) -> dict:
        """Return all graph nodes and directed edges for visualization."""
        nodes_query = """
        MATCH (n)
        WHERE n.name IS NOT NULL
        RETURN DISTINCT
            n.name AS id,
            n.name AS name,
            labels(n)[0] AS type,
            coalesce(n.aliases, []) AS aliases,
            n.lat AS lat,
            n.lng AS lng,
            n.location AS location
        ORDER BY name
        """
        edges_query = """
        MATCH (a)-[r]->(b)
        WHERE a.name IS NOT NULL AND b.name IS NOT NULL
        RETURN a.name AS source, b.name AS target, type(r) AS relationship
        ORDER BY source, relationship, target
        """
        nodes = self.fetch_all(nodes_query)
        edges = self.fetch_all(edges_query)
        return {
            "nodes": nodes,
            "edges": edges,
            "total_nodes": len(nodes),
            "total_edges": len(edges),
        }

    def get_stats(self) -> dict:
        """Return total node and relationship counts."""
        query = """
        MATCH (n)
        WITH count(n) AS total_nodes
        MATCH ()-[r]->()
        RETURN total_nodes, count(r) AS total_relationships
        """
        result = self.fetch_one(query)
        return result or {"total_nodes": 0, "total_relationships": 0}

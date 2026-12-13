from app.repositories.base_repository import BaseRepository


class DependencyRepository(BaseRepository):
    """Repository for direct DEPENDS_ON relationship lookups."""

    def get_direct_depends_on(self, node_name: str) -> list[str]:
        """Return immediate upstream dependencies for a node."""
        query = """
        MATCH (n {name: $node_name})-[:DEPENDS_ON]->(m)
        RETURN m.name AS dependency
        """
        return [row["dependency"] for row in self.fetch_all(query, node_name=node_name)]

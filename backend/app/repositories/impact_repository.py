from app.repositories.base_repository import BaseRepository


class ImpactRepository(BaseRepository):
    """Repository for downstream impact queries."""

    def get_affected_nodes(self, node_name: str) -> list[str]:
        """Return distinct downstream node names reachable via impact edges."""
        query = """
        MATCH (n {name: $node_name})-[:SUPPLIES|AFFECTS|HOSTS*1..5]->(m)
        RETURN DISTINCT m.name AS affected
        """
        return [row["affected"] for row in self.fetch_all(query, node_name=node_name)]

from app.repositories.base_repository import BaseRepository


class NodeRepository(BaseRepository):
    """Repository for querying and resolving graph entity nodes."""

    def ping(self) -> bool:
        """Verify Neo4j connectivity with a lightweight query."""
        record = self.fetch_one("RETURN 1 AS ok")
        return bool(record and record.get("ok") == 1)

    def find_by_term(self, search_term: str) -> dict | None:
        """Resolve a node by exact name or alias (case-insensitive)."""
        query = """
        MATCH (n)
        WHERE
            toLower(n.name) = toLower($search)
            OR any(alias IN coalesce(n.aliases, []) WHERE toLower(alias) = toLower($search))
        RETURN n.name AS name, labels(n)[0] AS type, n.lat AS lat, n.lng AS lng, n.location AS location
        LIMIT 1
        """
        return self.fetch_one(query, search=search_term)

    def get_direct_dependencies(self, node_name: str) -> list[dict]:
        """Return outgoing relationships and target node names for a node."""
        query = """
        MATCH (n)
        WHERE toLower(n.name) = toLower($node_name)
        MATCH (n)-[r]->(m)
        RETURN type(r) AS relationship, m.name AS dependency
        """
        return self.fetch_all(query, node_name=node_name)

    def list_names(self) -> list[str]:
        """Return all named nodes sorted alphabetically."""
        query = """
        MATCH (n)
        WHERE n.name IS NOT NULL
        RETURN DISTINCT n.name AS name
        ORDER BY name
        """
        return [row["name"] for row in self.fetch_all(query)]

    def list_nodes(self) -> list[dict]:
        """Return all named nodes with their primary label."""
        query = """
        MATCH (n)
        WHERE n.name IS NOT NULL
        RETURN DISTINCT n.name AS name, labels(n)[0] AS type, n.lat AS lat, n.lng AS lng, n.location AS location
        ORDER BY name
        """
        return self.fetch_all(query)

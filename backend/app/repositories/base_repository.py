from typing import Any

from app.database.neo4j import neo4j_conn


class BaseRepository:
    """Shared Neo4j query execution helpers for domain repositories."""

    def __init__(self, conn=neo4j_conn):
        self.db = conn

    def fetch_all(self, query: str, **params: Any) -> list[dict[str, Any]]:
        """Execute a Cypher query and return all records as dictionaries."""
        with self.db.driver.session() as session:
            result = session.run(query, **params)
            return [record.data() for record in result]

    def fetch_one(self, query: str, **params: Any) -> dict[str, Any] | None:
        """Execute a Cypher query and return the first record as a dict, or None."""
        with self.db.driver.session() as session:
            record = session.run(query, **params).single()
            return record.data() if record else None

from app.repositories.base_repository import BaseRepository


class PortfolioRepository(BaseRepository):
    """Repository for portfolio dependency queries."""

    def get_portfolio_nodes(self, names: list[str]) -> list[dict]:
        """Resolve multiple node names against the graph."""
        query = """
        MATCH (n)
        WHERE n.name IN $names
        RETURN n.name AS name, labels(n)[0] AS type
        """
        return self.fetch_all(query, names=names)

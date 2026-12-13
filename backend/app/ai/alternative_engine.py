from app.database.neo4j import neo4j_conn
from app.graph.graph_queries import find_node


def get_alternatives(node_name: str):
    """Discover peer alternatives dynamically from Neo4j sharing the same category without downstream lock-in."""
    node = find_node(node_name)
    if not node:
        return {"node": node_name, "alternatives": []}

    canonical_name = node["name"]
    node_type = node["type"]

    if node_type == "Country":
        return {"node": canonical_name, "alternatives": []}

    query = """
    MATCH (target {name: $name})
    MATCH (peer)
    WHERE peer.name IS NOT NULL
      AND peer.name <> target.name
      AND labels(peer)[0] = $node_type
      AND NOT (target)-[:SUPPLIES*1..3]->(peer)
      AND NOT (peer)-[:SUPPLIES*1..3]->(target)
      AND NOT (target)-[:DEPENDS_ON*1..3]->(peer)
      AND NOT (peer)-[:DEPENDS_ON*1..3]->(target)
    OPTIONAL MATCH (peer)-[:SUPPLIES|HOSTS|AFFECTS*1..3]->(downstream)
    RETURN peer.name AS name, count(DISTINCT downstream) AS reach
    ORDER BY reach DESC, name ASC
    """

    with neo4j_conn.driver.session() as session:
        records = session.run(query, name=canonical_name, node_type=node_type)
        alternatives = [record["name"] for record in records]

    return {
        "node": canonical_name,
        "alternatives": alternatives,
    }

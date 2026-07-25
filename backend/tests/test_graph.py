from app.database.neo4j import neo4j_conn
from tests.utils import TestResult


def run():

    result = TestResult("Graph Integrity")

    with neo4j_conn.driver.session() as session:

        node_count = session.run("""
            MATCH (n)
            RETURN count(n) AS c
        """).single()["c"]

        relationship_count = session.run("""
            MATCH ()-[r]->()
            RETURN count(r) AS c
        """).single()["c"]

        unnamed = session.run("""
            MATCH (n)
            WHERE n.name IS NULL
            RETURN count(n) AS c
        """).single()["c"]

        duplicates = session.run("""
            MATCH (n)
            WITH n.name AS name, count(*) AS c
            WHERE c > 1
            RETURN count(*) AS c
        """).single()["c"]

    result.info(f"Nodes: {node_count}")
    result.info(f"Relationships: {relationship_count}")

    if node_count != 31:
        result.fail(f"Expected 31 nodes, found {node_count}")

    if relationship_count != 35:
        result.fail(f"Expected 35 relationships, found {relationship_count}")

    if unnamed != 0:
        result.fail(f"{unnamed} unnamed nodes detected")

    if duplicates != 0:
        result.fail(f"{duplicates} duplicate node names detected")

    return result
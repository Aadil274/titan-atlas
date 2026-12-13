from app.database.neo4j import neo4j_conn


def build_dependency_cascade(source_node):
    """Traverse downstream failure propagation across dependency, supply, hosting, ownership, and location links."""
    cascade = {}
    visited = set()

    def traverse(node_name):
        if node_name in visited:
            return

        visited.add(node_name)

        query = """
        MATCH (n {name:$node_name})
        OPTIONAL MATCH (n)<-[:DEPENDS_ON|LOCATED_IN]-(m1)
        OPTIONAL MATCH (n)-[:SUPPLIES|AFFECTS|HOSTS|OWNS]->(m2)
        WITH collect(DISTINCT m1.name) + collect(DISTINCT m2.name) AS raw_dependents
        UNWIND raw_dependents AS dep
        WITH DISTINCT dep
        WHERE dep IS NOT NULL AND dep <> $node_name
        RETURN dep AS dependent
        ORDER BY dependent
        """

        with neo4j_conn.driver.session() as session:
            results = session.run(query, node_name=node_name)
            dependents = [
                record["dependent"]
                for record in results
                if record["dependent"] not in visited
            ]

        if dependents:
            cascade[node_name] = dependents

        for dependent in dependents:
            traverse(dependent)

    traverse(source_node)
    return cascade

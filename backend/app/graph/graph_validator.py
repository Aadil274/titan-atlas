from app.database.neo4j import neo4j_conn


def validate_graph():

    with neo4j_conn.driver.session() as session:

        # -----------------------------
        # Total Nodes
        # -----------------------------
        node_count = session.run("""
            MATCH (n)
            RETURN count(n) AS count
        """).single()["count"]

        # -----------------------------
        # Total Relationships
        # -----------------------------
        relationship_count = session.run("""
            MATCH ()-[r]->()
            RETURN count(r) AS count
        """).single()["count"]

        # -----------------------------
        # Nodes without a name
        # -----------------------------
        unnamed = session.run("""
            MATCH (n)
            WHERE n.name IS NULL
            RETURN count(n) AS count
        """).single()["count"]

        # -----------------------------
        # Duplicate names
        # -----------------------------
        duplicates = session.run("""
            MATCH (n)
            WITH n.name AS name, count(*) AS c
            WHERE c > 1
            RETURN count(*) AS count
        """).single()["count"]

        print("\n========== GRAPH VALIDATION ==========")
        print(f"Nodes           : {node_count}")
        print(f"Relationships   : {relationship_count}")
        print(f"Unnamed Nodes   : {unnamed}")
        print(f"Duplicate Names : {duplicates}")

        if unnamed != 0:
            raise Exception("Validation failed: unnamed nodes exist.")

        if duplicates != 0:
            raise Exception("Validation failed: duplicate node names exist.")

        if node_count < 31:
            raise Exception("Validation failed: missing nodes.")

        if relationship_count < 35:
            raise Exception("Validation failed: missing relationships.")

        print("\nGraph validation PASSED.\n")
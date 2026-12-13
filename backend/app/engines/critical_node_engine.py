from app.database.neo4j import neo4j_conn
from app.engines.scoring_engine import calculate_risk_score, get_criticality


def get_critical_nodes():
    query = """
    MATCH (n)
    WHERE n.name IS NOT NULL
      AND (
        EXISTS { MATCH (n)-[:SUPPLIES|AFFECTS|HOSTS]->() }
        OR EXISTS { MATCH ()-[:SUPPLIES|AFFECTS|HOSTS]->(n) }
      )
    OPTIONAL MATCH (n)-[:SUPPLIES|AFFECTS|HOSTS*1..5]->(m)
    RETURN n.name AS node, count(DISTINCT m) AS blast_radius
    """

    with neo4j_conn.driver.session() as session:
        records = [record.data() for record in session.run(query)]

    analysis = []
    for row in records:
        blast_radius = row["blast_radius"]
        risk_score = calculate_risk_score(blast_radius)
        criticality = get_criticality(risk_score)
        analysis.append({
            "node": row["node"],
            "blast_radius": blast_radius,
            "risk_score": risk_score,
            "criticality": criticality,
        })

    analysis.sort(key=lambda x: x["risk_score"], reverse=True)
    return analysis
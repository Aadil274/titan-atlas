from app.database.neo4j import neo4j_conn


def _score_from_blast_radius(blast_radius: int) -> tuple[int, str]:
    score = max(0, 100 - (blast_radius * 10))
    if score < 50:
        risk = "HIGH"
    elif score < 70:
        risk = "MEDIUM"
    else:
        risk = "LOW"
    return score, risk


def generate_network_ranking():
    query = """
    MATCH (n)
    WHERE n.name IS NOT NULL
    OPTIONAL MATCH (n)-[:SUPPLIES|AFFECTS|HOSTS*1..5]->(m)
    RETURN n.name AS node, count(DISTINCT m) AS blast_radius
    """

    with neo4j_conn.driver.session() as session:
        records = [record.data() for record in session.run(query)]

    rankings = []
    for row in records:
        blast_radius = row["blast_radius"]
        resilience_score, risk_level = _score_from_blast_radius(blast_radius)
        rankings.append({
            "node": row["node"],
            "resilience_score": resilience_score,
            "risk_level": risk_level,
            "blast_radius": blast_radius,
        })

    rankings.sort(key=lambda x: x["resilience_score"])

    for rank, item in enumerate(rankings, start=1):
        item["rank"] = rank

    return {
        "highest_risk_node": rankings[0]["node"] if rankings else None,
        "lowest_risk_node": rankings[-1]["node"] if rankings else None,
        "total_nodes": len(rankings),
        "rankings": rankings,
    }
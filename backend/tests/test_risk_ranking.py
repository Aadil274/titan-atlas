from tests.utils import TestResult

from app.engines.risk_ranking_engine import (
    generate_network_ranking
)


def run():

    result = TestResult("Risk Ranking")

    data = generate_network_ranking()

    rankings = data.get("rankings", [])

    if not rankings:
        result.fail("No rankings generated")
        return result

    if rankings[0]["node"] != "ASML":
        result.fail("Highest risk node should be ASML")

    if rankings[1]["node"] != "TSMC":
        result.fail("Second highest should be TSMC")

    if rankings[2]["node"] != "NVIDIA":
        result.fail("Third highest should be NVIDIA")

    result.info("Ranking order correct")

    return result
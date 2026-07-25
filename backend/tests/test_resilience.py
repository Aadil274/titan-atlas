from tests.utils import TestResult

from app.engines.resilience_score_engine import (
    calculate_resilience_score
)


def run():

    result = TestResult("Resilience Engine")

    data = calculate_resilience_score("ASML")

    if data is None:
        result.fail("Returned None")
        return result

    score = data.get("resilience_score")

    if score != 10:
        result.fail(
            f"Expected resilience score 10, got {score}"
        )

    if data.get("risk_level") != "HIGH":
        result.fail("Incorrect risk level")

    if data.get("blast_radius", 0) < 8:
        result.fail("Blast radius unexpectedly low")

    result.info("Resilience calculation correct")

    return result
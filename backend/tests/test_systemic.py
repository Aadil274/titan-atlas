from tests.utils import TestResult

from app.engines.systemic_risk_engine import (
    calculate_systemic_risk
)


def run():

    result = TestResult("Systemic Risk")

    data = calculate_systemic_risk("ASML")

    if data is None:
        result.fail("Returned None")
        return result

    if data["risk_level"] != "CRITICAL":
        result.fail("ASML should be CRITICAL")

    if data["dependency_depth"] != 0:
        result.fail("Dependency depth should be 0")

    if data["blast_radius"] < 8:
        result.fail("Blast radius incorrect")

    result.info("Systemic analysis correct")

    return result
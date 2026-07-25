from tests.utils import TestResult

from app.engines.atlas_engine import (
    analyze_impact
)


def run():

    result = TestResult("Impact Engine")

    data = analyze_impact("TSMC")

    if data is None:
        result.fail("Returned None")
        return result

    expected_chain = [
        "TSMC",
        "NVIDIA",
        "AWS",
        "Azure",
        "OpenAI",
        "Anthropic"
    ]

    impact_chain = data.get(
        "impact_chain",
        []
    )

    if impact_chain != expected_chain:
        result.fail(
            f"Expected chain: {expected_chain}"
        )
        result.fail(
            f"Received chain: {impact_chain}"
        )

    expected_radius = len(expected_chain) - 1

    if data.get("blast_radius") != expected_radius:
        result.fail(
            f"Blast radius should be {expected_radius}"
        )

    if len(impact_chain) != len(set(impact_chain)):
        result.fail(
            "Duplicate nodes found"
        )

    if impact_chain[0] != "TSMC":
        result.fail(
            "Impact chain root incorrect"
        )

    result.info(
        "Impact simulation correct"
    )

    return result
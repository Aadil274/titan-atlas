from tests.utils import TestResult

from app.engines.dependency_engine import (
    get_dependency_chain
)


def run():

    result = TestResult("Dependency Engine")

    expected_chain = [
        "OpenAI",
        "Azure",
        "NVIDIA",
        "TSMC",
        "ASML"
    ]

    data = get_dependency_chain("OpenAI")

    if data is None:
        result.fail("Dependency chain returned None")
        return result

    chain = data.get("full_dependency_chain", [])

    if chain != expected_chain:
        result.fail(f"Expected: {expected_chain}")
        result.fail(f"Received: {chain}")
        return result

    result.info("Dependency chain is correct")

    if len(chain) != 5:
        result.fail(f"Expected length 5, found {len(chain)}")

    if chain[0] != "OpenAI":
        result.fail("Root node incorrect")

    if chain[-1] != "ASML":
        result.fail("Leaf node incorrect")

    if len(chain) != len(set(chain)):
        result.fail("Duplicate nodes detected")

    return result
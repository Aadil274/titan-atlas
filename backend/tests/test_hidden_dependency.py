from tests.utils import TestResult

from app.engines.hidden_dependency_engine import (
    find_hidden_dependencies
)


def run():

    result = TestResult("Hidden Dependency Engine")

    data = find_hidden_dependencies("OpenAI")

    if data is None:
        result.fail("Returned None")
        return result

    expected_hidden = [
        "NVIDIA",
        "TSMC",
        "ASML"
    ]

    hidden = data.get(
        "hidden_dependencies",
        []
    )

    if hidden != expected_hidden:
        result.fail(
            f"Expected {expected_hidden}"
        )
        result.fail(
            f"Received {hidden}"
        )

    if data.get("direct_dependency") != "Azure":
        result.fail(
            "Incorrect direct dependency"
        )

    if len(hidden) != 3:
        result.fail(
            "Incorrect hidden dependency count"
        )

    result.info(
        "Hidden dependency chain correct"
    )

    return result
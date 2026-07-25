from tests.utils import TestResult

from app.graph.graph_queries import find_node


def run():

    result = TestResult("Node Search")

    test_cases = [
        "OpenAI",
        "openai",
        "OPENAI",
        "Azure",
        "azure",
        "AWS",
        "aws",
        "TSMC",
        "tsmc",
        "NVIDIA",
        "nvidia",
        "ASML",
        "asml"
    ]

    for node in test_cases:

        data = find_node(node)

        if data is None:
            result.fail(f"{node} not found")
        else:
            result.info(f"{node} ✓")

    return result
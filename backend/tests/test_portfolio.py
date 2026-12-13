from tests.utils import TestResult

from app.engines.portfolio_risk_engine import (
    analyze_portfolio
)


def run():

    result = TestResult("Portfolio Risk")

    portfolio = [
        "OpenAI",
        "Anthropic",
        "Cohere"
    ]

    data = analyze_portfolio(portfolio)

    if data is None:
        result.fail("Returned None")
        return result

    if data["portfolio_risk"] != "HIGH":
        result.fail("Portfolio should be HIGH risk")

    if data["concentration_score"] != 100:
        result.fail("Expected concentration score 100")

    expected = {
        "ASML",
        "TSMC",
        "NVIDIA"
    }

    if set(data["single_points_of_failure"]) != expected:
        result.fail("Incorrect SPOFs detected")

    result.info("Portfolio analysis correct")

    return result
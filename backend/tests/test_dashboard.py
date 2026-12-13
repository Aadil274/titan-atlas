from tests.utils import TestResult

from app.engines.dashboard_engine import (
    generate_dashboard
)


def run():

    result = TestResult("Dashboard")

    data = generate_dashboard()

    required = [
        "network_summary",
        "critical_nodes",
        "systemic_rankings",
        "portfolio_hotspots"
    ]

    for key in required:
        if key not in data:
            result.fail(f"Missing {key}")

    summary = data["network_summary"]

    if summary["highest_risk_node"] != "ASML":
        result.fail("Highest risk node incorrect")

    if len(data["systemic_rankings"]) == 0:
        result.fail("No rankings generated")

    if len(data["critical_nodes"]) == 0:
        result.fail("No critical nodes generated")

    result.info(
        "Dashboard generated correctly"
    )

    return result
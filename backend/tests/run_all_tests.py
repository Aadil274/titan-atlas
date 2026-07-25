from tests.test_graph import run as graph_test
from tests.test_node_search import run as node_search_test
from tests.test_dependency import run as dependency_test
from tests.test_hidden_dependency import run as hidden_dependency_test
from tests.test_impact import run as impact_test
from tests.test_resilience import run as resilience_test
from tests.test_risk_ranking import run as risk_ranking_test
from tests.test_portfolio import run as portfolio_test
from tests.test_systemic import run as systemic_test
from tests.test_dashboard import run as dashboard_test

def main():

    print()

    print("=" * 55)
    print("         TITAN ATLAS BACKEND VALIDATION")
    print("=" * 55)
    print()

    tests = [
        graph_test,
        node_search_test,
        dependency_test,
        hidden_dependency_test,
        impact_test,
        resilience_test,
        risk_ranking_test,
        portfolio_test,
        systemic_test,
        dashboard_test
    ]

    passed = 0
    failed = 0

    for test in tests:

        result = test()

        result.print_result()

        if result.success:
            passed += 1
        else:
            failed += 1

    print("=" * 55)

    print(f"Passed : {passed}")
    print(f"Failed : {failed}")

    print("=" * 55)

    if failed == 0:
        print("BACKEND STATUS : HEALTHY")
    else:
        print("BACKEND STATUS : ATTENTION REQUIRED")

    print()


if __name__ == "__main__":
    main()
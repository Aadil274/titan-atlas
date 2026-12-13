from app.simulation.scenario_library import SCENARIOS


class ScenarioRepository:
    """Repository for predefined disruption scenarios."""

    def list_scenarios(self) -> list[dict]:
        """Return all predefined scenarios with their IDs."""
        return [{"id": key, **value} for key, value in SCENARIOS.items()]

    def get_scenario(self, scenario_id: str) -> dict | None:
        """Return a single scenario definition by ID."""
        scenario = SCENARIOS.get(scenario_id)
        if not scenario:
            return None
        return {"id": scenario_id, **scenario}

import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


class ApiContractTests(unittest.TestCase):
    def test_root_and_cors_headers(self):
        res = client.get("/", headers={"Origin": "http://localhost:5173"})
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json(), {"status": "running"})
        self.assertEqual(
            res.headers.get("access-control-allow-origin"),
            "http://localhost:5173",
        )

    def test_health_ok_and_degraded(self):
        with patch("app.api.health.node_repository.ping", return_value=True):
            ok_res = client.get("/health")
            self.assertEqual(ok_res.status_code, 200)
            self.assertEqual(ok_res.json()["status"], "ok")

        with patch("app.api.health.node_repository.ping", return_value=False):
            fail_res = client.get("/health")
            self.assertEqual(fail_res.status_code, 503)
            self.assertEqual(fail_res.json()["status"], "degraded")

    def test_atlas_graph_and_nodes_mocked(self):
        mock_topology = {
            "nodes": [{"id": "TSMC", "name": "TSMC", "type": "Semiconductor", "aliases": []}],
            "edges": [{"source": "ASML", "target": "TSMC", "relationship": "SUPPLIES"}],
            "total_nodes": 1,
            "total_edges": 1,
        }
        with patch("app.api.atlas.graph_service.get_graph_topology", return_value=mock_topology):
            res = client.get("/atlas/graph")
            self.assertEqual(res.status_code, 200)
            self.assertEqual(res.json()["total_edges"], 1)

        with patch("app.api.atlas.graph_service.get_node_details", return_value=None):
            missing = client.get("/atlas/node/unknown-entity")
            self.assertEqual(missing.status_code, 404)

    def test_titan_scenarios_and_ask_validation(self):
        res = client.get("/titan/scenarios")
        self.assertEqual(res.status_code, 200)
        ids = [item["id"] for item in res.json()]
        self.assertIn("taiwan-crisis", ids)

        blank = client.post("/titan/ask", json={"question": "   "})
        self.assertEqual(blank.status_code, 422)

        sample_answer = {
            "question": "What happens if NVIDIA fails?",
            "type": "failure",
            "entity": "NVIDIA",
            "result": {"simulation": {}, "executive_brief": {}},
            "narrative": "Sample narrative",
        }
        with patch("app.api.titan.analysis_service.answer_titan_question", return_value=sample_answer):
            body_res = client.post("/titan/ask", json={"question": "What happens if NVIDIA fails?"})
            self.assertEqual(body_res.status_code, 200)
            self.assertEqual(body_res.json()["entity"], "NVIDIA")

            query_res = client.post("/titan/ask?question=What+happens+if+NVIDIA+fails?")
            self.assertEqual(query_res.status_code, 200)
            self.assertEqual(query_res.json()["type"], "failure")

    def test_missing_node_guards_and_punctuation_stripping(self):
        with patch("app.engines.atlas_engine.find_node", return_value=None):
            res = client.get("/titan/resilience/score/nonexistent")
            self.assertEqual(res.status_code, 404)

            rec_res = client.get("/titan/recommend/nonexistent")
            self.assertEqual(rec_res.status_code, 404)

        with patch("app.engines.titan_engine.find_node", return_value=None):
            cmp_res = client.get("/titan/compare?original=NVIDIA&alternative=nonexistent")
            self.assertEqual(cmp_res.status_code, 404)

        with patch("app.engines.dependency_engine.find_node", return_value=None), patch(
            "app.engines.atlas_engine.find_node", return_value=None
        ):
            risk_res = client.get("/titan/risk/nonexistent")
            self.assertEqual(risk_res.status_code, 404)

            cmp_risk = client.get("/titan/compare-risk?node1=OpenAI&node2=nonexistent")
            self.assertEqual(cmp_risk.status_code, 404)

        from app.ai.reasoning_engine import extract_entities

        with patch(
            "app.ai.reasoning_engine.find_node",
            side_effect=lambda phrase: {"name": "NVIDIA", "type": "Semiconductor"}
            if phrase == "NVIDIA"
            else None,
        ):
            self.assertEqual(extract_entities("What happens if NVIDIA?"), ["NVIDIA"])


if __name__ == "__main__":
    unittest.main()

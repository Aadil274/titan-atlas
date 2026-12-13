import re

from app.ai.llm_client import generate_json, is_llm_configured
from app.graph.graph_queries import find_node
from app.repositories import node_repository

FAILURE_WORDS = [
    "fail",
    "fails",
    "failure",
    "down",
    "offline",
    "outage",
    "disruption",
    "disrupt",
    "collapses",
    "collapse",
    "crisis",
    "shortage",
    "halt",
    "halts",
    "stop",
    "stops",
    "break",
    "breaks",
    "impact",
    "impacts",
    "affected",
    "compromised",
    "sanction",
    "sanctions",
    "goes",
]

ROOT_CAUSE_WORDS = ["why", "depend", "depends", "trace", "origin", "root cause", "upstream"]
LOSS_WORDS = ["lose", "loses", "without", "cut off"]


def extract_entities(question: str) -> list[str]:
    """Extract canonical graph entity names mentioned in a question."""
    cleaned = re.sub(r"[^\w\s.\-]", " ", question)
    words = cleaned.split()
    entities: list[str] = []

    for size in [3, 2, 1]:
        for i in range(len(words) - size + 1):
            phrase = " ".join(words[i : i + size])
            node = find_node(phrase)
            if node and node["name"] not in entities:
                entities.append(node["name"])

    return entities


def classify_query(question: str) -> str:
    """Classify a supply-chain risk question deterministically."""
    q = question.lower()

    if any(word in q for word in ROOT_CAUSE_WORDS):
        return "root_cause"

    if any(word in q for word in LOSS_WORDS):
        return "dependency_failure"

    if " and " in q and any(word in q for word in FAILURE_WORDS):
        return "multi_failure"

    if any(word in q for word in FAILURE_WORDS) or q.startswith("what if"):
        return "failure"

    return "unknown"


def _analyze_with_llm(question: str) -> dict | None:
    if not is_llm_configured():
        return None

    known_entities = node_repository.list_names()
    prompt = (
        f"Known supply-chain graph entities: {', '.join(known_entities)}\n\n"
        f"User question: {question}\n\n"
        "Return strict JSON with keys:\n"
        '- "query_type": one of "failure", "multi_failure", "dependency_failure", "root_cause", "unknown"\n'
        '- "entities": array of exact entity names from the known list above, in order of relevance.'
    )
    parsed = generate_json(
        prompt,
        system_instruction=(
            "You classify supply-chain risk questions and map mentions (including cities/countries/aliases) "
            "to exact entity names from the provided graph list. Respond with JSON only."
        ),
    )
    if not parsed:
        return None

    qtype = parsed.get("query_type")
    raw_entities = parsed.get("entities")
    if qtype not in {"failure", "multi_failure", "dependency_failure", "root_cause", "unknown"}:
        return None
    if not isinstance(raw_entities, list):
        return None

    known_set = set(known_entities)
    valid_entities = [e for e in raw_entities if isinstance(e, str) and e in known_set]
    if not valid_entities:
        return None

    return {"query_type": qtype, "entities": valid_entities}


def analyze_question(question: str) -> dict:
    """Resolve question intent and canonical graph entities via Gemini (when configured) or NLP rules."""
    llm_result = _analyze_with_llm(question)
    if llm_result:
        return llm_result

    entities = extract_entities(question)
    query_type = classify_query(question)

    # If entities were recognized and user asked an open question like "What about TSMC?", default to failure sim
    if entities and query_type == "unknown":
        query_type = "multi_failure" if len(entities) > 1 and " and " in question.lower() else "failure"

    return {
        "query_type": query_type,
        "entities": entities,
    }

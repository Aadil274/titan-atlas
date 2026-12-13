from app.ai.llm_client import generate_text, is_llm_configured


def generate_narrative(simulation: dict) -> str:
    """Synthesize a narrative describing the simulated disruption wave."""
    timeline = simulation.get("timeline", {})
    day_0 = timeline.get("day_0", [])
    day_7 = timeline.get("day_7", [])
    day_30 = timeline.get("day_30", [])
    source = simulation["source"]
    severity = simulation.get("severity", "LOW")
    blast_radius = simulation.get("blast_radius", 0)

    if is_llm_configured():
        prompt = (
            f"Disruption Source: {source}\n"
            f"Severity: {severity}\n"
            f"Total Downstream Blast Radius: {blast_radius}\n"
            f"Day 0 Immediate Impact: {day_0}\n"
            f"Day 7 Secondary Impact: {day_7}\n"
            f"Day 30 Downstream Impact: {day_30}\n"
            f"Cascade Edges: {simulation.get('cascade', {})}\n\n"
            "Write a concise 2-3 sentence executive risk narrative strictly grounded in the entities above."
        )
        llm_text = generate_text(
            prompt,
            system_instruction="You are a supply-chain risk analyst. Only cite entities present in the provided simulation telemetry.",
        )
        if llm_text:
            return llm_text

    if blast_radius == 0:
        return (
            f"A localized disruption at {source} ({severity} severity) produces no further downstream "
            "cascade edges in the tracked dependency graph."
        )

    story = [
        f"A {severity.lower()}-severity disruption at {source} propagates across {blast_radius} downstream entity(ies)."
    ]

    if day_0:
        story.append(f"Immediate Day 0 exposure hits {', '.join(day_0)}.")
    if day_7:
        story.append(f"Within 7 days, secondary contagion spreads to {', '.join(day_7)}.")
    if day_30:
        story.append(f"By Day 30, downstream operations at {', '.join(day_30)} face material disruption.")

    return " ".join(story)

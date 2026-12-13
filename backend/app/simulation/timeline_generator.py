def generate_timeline(cascade):
    timeline = {
        "day_0": [],
        "day_7": [],
        "day_30": []
    }

    if not cascade:
        return timeline

    roots = set(cascade.keys())
    children = set()
    for nodes in cascade.values():
        children.update(nodes)

    source_nodes = roots - children
    source = next(iter(source_nodes), next(iter(cascade.keys())))

    queue = [(source, 0)]
    visited = set()

    while queue:
        node, depth = queue.pop(0)
        if node in visited:
            continue

        visited.add(node)

        if depth > 0:
            if depth == 1:
                timeline["day_0"].append(node)
            elif depth == 2:
                timeline["day_7"].append(node)
            else:
                timeline["day_30"].append(node)

        for child in cascade.get(node, []):
            queue.append((child, depth + 1))

    return timeline

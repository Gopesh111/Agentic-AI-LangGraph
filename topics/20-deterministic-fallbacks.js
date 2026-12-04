window.TOPICS.push({
  "id": "20",
  "group": "RAG & Data Patterns",
  "title": "Deterministic Fallbacks (Fast-Pathing)",
  "script": "20 - Deterministic Fallbacks (Fast-Pathing)/topic_20_fast_pathing.py",
  "summary": "Intercept predictable inputs with regex rules at the entry node to skip LLM calls entirely.",
  "points": [
    "fast_router_node checks compiled regexes for greetings and help commands first.",
    "On a match, it sets response immediately and routes straight to END (0ms LLM latency, $0 token cost).",
    "Only unmatched queries fall through to llm_reasoning_node."
  ],
  "state": [
    "question: str",
    "route: str",
    "response: str"
  ],
  "code": `def choose_execution_path(state: RouterState):
    if state["route"] == "fast_path":
        return END
    return "llm_path"`,
  "takeaway": "Don't pay LLM latency and token cost for queries a 2-line regex can answer deterministically.",
  "diagram": {
    "nodes": [
      {
        "id": "s",
        "label": "START",
        "kind": "start",
        "col": 0,
        "row": 0.5
      },
      {
        "id": "r",
        "label": "router",
        "kind": "node",
        "col": 1,
        "row": 0.5
      },
      {
        "id": "l",
        "label": "llm_path",
        "kind": "node",
        "col": 2,
        "row": 1
      },
      {
        "id": "e",
        "label": "END",
        "kind": "end",
        "col": 3,
        "row": 0.5
      }
    ],
    "edges": [
      {
        "from": "s",
        "to": "r"
      },
      {
        "from": "r",
        "to": "e",
        "kind": "conditional",
        "label": "fast_path",
        "bend": -32
      },
      {
        "from": "r",
        "to": "l",
        "kind": "conditional",
        "label": "complex"
      },
      {
        "from": "l",
        "to": "e"
      }
    ]
  }
});

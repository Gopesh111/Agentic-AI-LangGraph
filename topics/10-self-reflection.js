window.TOPICS.push({
  "id": "10",
  "group": "Memory & Control",
  "title": "Self-Reflection & Correction (Critic Loop)",
  "script": "10 - Self-Reflection & Correction (Critic Loop)/topic_10_self_reflection.py",
  "summary": "Pair a generator with a critic in a bounded cycle so syntax or logic errors are caught and rewritten automatically.",
  "points": [
    "generator produces a draft (attempt 1 intentionally omits a colon) and increments iterations.",
    "critic validates the output and writes is_valid plus actionable feedback.",
    "reflection_router ends on valid output or when iterations >= 3, otherwise loops back to generator."
  ],
  "state": [
    "draft: str",
    "feedback: str",
    "iterations: int",
    "is_valid: bool"
  ],
  "code": `def reflection_router(state: AgentState) -> Literal["generator", "__end__"]:
    if state["is_valid"] or state["iterations"] >= 3:
        return "__end__"
    return "generator"`,
  "takeaway": "Always pair self-correction loops with an iteration cap to prevent infinite retries.",
  "diagram": {
    "nodes": [
      {
        "id": "s",
        "label": "START",
        "kind": "start",
        "col": 0,
        "row": 0
      },
      {
        "id": "g",
        "label": "generator",
        "kind": "node",
        "col": 1,
        "row": 0
      },
      {
        "id": "c",
        "label": "critic",
        "kind": "node",
        "col": 2,
        "row": 0
      },
      {
        "id": "e",
        "label": "END",
        "kind": "end",
        "col": 3,
        "row": 0
      }
    ],
    "edges": [
      {
        "from": "s",
        "to": "g"
      },
      {
        "from": "g",
        "to": "c"
      },
      {
        "from": "c",
        "to": "g",
        "kind": "conditional",
        "label": "retry (<3)",
        "bend": -86
      },
      {
        "from": "c",
        "to": "e",
        "kind": "conditional",
        "label": "valid / max"
      }
    ]
  }
});

window.TOPICS.push({
  "id": "13",
  "group": "Reliability & Execution",
  "title": "Reliability (Circuit Breaker Pattern)",
  "script": "13 - Reliability (Circuit Breaker Pattern)/topic_13_circuit_breaker.py",
  "summary": "Track consecutive tool failures in state and trip a graceful exit after N attempts to stop runaway loops.",
  "points": [
    "faulty_tool simulates a database timeout and increments retry_count on every failure.",
    "check_breaker routes back to agent while retry_count < 3.",
    "At 3 failures, check_breaker trips to safety_exit, returning a clean fallback message."
  ],
  "state": [
    "messages: list[BaseMessage]",
    "retry_count: int"
  ],
  "code": `def check_breaker(state: AgentState):
    if state.get("retry_count", 0) >= 3:
        return "halt"
    return "retry"

workflow.add_conditional_edges("tool", check_breaker, {"halt": "exit", "retry": "agent"})`,
  "takeaway": "A failure counter plus a hard cutoff protects API budgets when external tools go down.",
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
        "id": "a",
        "label": "agent",
        "kind": "node",
        "col": 1,
        "row": 0
      },
      {
        "id": "t",
        "label": "tool",
        "kind": "node",
        "col": 2,
        "row": 0
      },
      {
        "id": "x",
        "label": "exit",
        "kind": "node",
        "col": 3,
        "row": 0
      },
      {
        "id": "e",
        "label": "END",
        "kind": "end",
        "col": 4,
        "row": 0
      }
    ],
    "edges": [
      {
        "from": "s",
        "to": "a"
      },
      {
        "from": "a",
        "to": "t"
      },
      {
        "from": "t",
        "to": "a",
        "kind": "conditional",
        "label": "retry (<3)",
        "bend": -86
      },
      {
        "from": "t",
        "to": "x",
        "kind": "conditional",
        "label": "halt (>=3)"
      },
      {
        "from": "x",
        "to": "e"
      }
    ]
  }
});

window.TOPICS.push({
  "id": "14",
  "group": "Reliability & Execution",
  "title": "HITL & Self-Healing Execution",
  "script": "14 - Human-in-the-Loop & Self-Healing Execution/topic_14_code_interpreter.py",
  "summary": "Combine human review before code execution with an automated stderr feedback loop and retry cap.",
  "points": [
    "write_code generates Python from task, or patches code using state['error'] on retries.",
    "human_approval prompts y/n in the terminal; denial exits immediately via route_human.",
    "execute_code runs the script in a 10s-timeout subprocess and routes errors back up to iteration 3."
  ],
  "state": [
    "task: str",
    "code: str",
    "error: str | None",
    "iteration: int",
    "approval: str"
  ],
  "code": `workflow.add_edge("write_code", "human_approval")
workflow.add_conditional_edges("human_approval", route_human)
workflow.add_conditional_edges("execute_code", route_execution)`,
  "takeaway": "Never auto-run generated code without a human gate, a subprocess timeout, and a retry cap.",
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
        "id": "w",
        "label": "write_code",
        "kind": "node",
        "col": 1,
        "row": 0.5
      },
      {
        "id": "h",
        "label": "human_approval",
        "kind": "interrupt",
        "col": 2,
        "row": 0.5
      },
      {
        "id": "x",
        "label": "execute_code",
        "kind": "node",
        "col": 3,
        "row": 0.5
      },
      {
        "id": "e",
        "label": "END",
        "kind": "end",
        "col": 4,
        "row": 0.5
      }
    ],
    "edges": [
      {
        "from": "s",
        "to": "w"
      },
      {
        "from": "w",
        "to": "h"
      },
      {
        "from": "h",
        "to": "x",
        "kind": "conditional",
        "label": "granted"
      },
      {
        "from": "h",
        "to": "e",
        "kind": "conditional",
        "label": "denied",
        "bend": 86
      },
      {
        "from": "x",
        "to": "w",
        "kind": "conditional",
        "label": "error (<3)",
        "bend": 86
      },
      {
        "from": "x",
        "to": "e",
        "kind": "conditional",
        "label": "ok / max"
      }
    ]
  }
});

window.TOPICS.push({
  "id": "06",
  "group": "Memory & Control",
  "title": "Human-in-the-Loop (HITL) Architecture",
  "script": "06 - Human-in-the-Loop (HITL) Architecture/topic_06_human_in_loop.py",
  "summary": "Gate side effects behind an explicit human approval flag stored in graph state.",
  "points": [
    "prepare_task drafts the email and sets status='needs_review' without firing any external API.",
    "human_node writes human_approved (hard-coded True in this starter demo; real interrupts appear in Topic 29).",
    "execute_node checks state['human_approved'] and either triggers the action or aborts."
  ],
  "state": [
    "task: str",
    "human_approved: bool",
    "status: str"
  ],
  "code": `workflow.set_entry_point("prepare_task")
workflow.add_edge("prepare_task", "human_node")
workflow.add_edge("human_node", "execute_node")
workflow.add_edge("execute_node", END)`,
  "takeaway": "Keep drafting separate from side effects so approval can sit cleanly between them.",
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
        "id": "p",
        "label": "prepare_task",
        "kind": "node",
        "col": 1,
        "row": 0
      },
      {
        "id": "h",
        "label": "human_node",
        "kind": "interrupt",
        "col": 2,
        "row": 0
      },
      {
        "id": "x",
        "label": "execute_node",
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
        "to": "p"
      },
      {
        "from": "p",
        "to": "h"
      },
      {
        "from": "h",
        "to": "x"
      },
      {
        "from": "x",
        "to": "e"
      }
    ]
  }
});

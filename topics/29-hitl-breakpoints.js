window.TOPICS.push({
  "id": "29",
  "group": "Evaluation & Orchestration",
  "title": "Human-in-the-Loop (Breakpoints & Approval)",
  "script": "29 - Human-in-the-Loop (Breakpoints & Approval)/topic_29_hitl.py",
  "summary": "Halt a checkpointed graph with interrupt_after, collect human approval, update state, and resume to execute or reject.",
  "points": [
    "planner_node drafts an ALTER TABLE SQL statement and sets approval_status='pending'.",
    "compile(checkpointer=MemorySaver(), interrupt_after=['planner']) freezes execution right after planning.",
    "After inspecting get_state(config), the human calls update_state() with approved/rejected and invoke(None, config)."
  ],
  "state": [
    "task: str",
    "drafted_action: str",
    "approval_status: str",
    "final_result: str"
  ],
  "code": `app = workflow.compile(checkpointer=MemorySaver(), interrupt_after=["planner"])

app.invoke(initial_state, config=config)
app.update_state(config, {"approval_status": "approved"})
result = app.invoke(None, config=config)`,
  "takeaway": "Native breakpoints + checkpointers let irreversible actions pause cleanly across process boundaries.",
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
        "id": "p",
        "label": "planner",
        "kind": "node",
        "col": 1,
        "row": 0.5
      },
      {
        "id": "bp",
        "label": "Breakpoint Pause",
        "kind": "interrupt",
        "col": 2,
        "row": 0.5
      },
      {
        "id": "x",
        "label": "execute",
        "kind": "node",
        "col": 3,
        "row": 0
      },
      {
        "id": "rj",
        "label": "rejection_handler",
        "kind": "node",
        "col": 3,
        "row": 1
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
        "to": "p"
      },
      {
        "from": "p",
        "to": "bp",
        "label": "interrupt_after"
      },
      {
        "from": "bp",
        "to": "x",
        "kind": "conditional",
        "label": "approved"
      },
      {
        "from": "bp",
        "to": "rj",
        "kind": "conditional",
        "label": "rejected"
      },
      {
        "from": "x",
        "to": "e"
      },
      {
        "from": "rj",
        "to": "e"
      }
    ]
  }
});

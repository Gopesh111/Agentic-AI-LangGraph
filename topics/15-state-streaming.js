window.TOPICS.push({
  "id": "15",
  "group": "Reliability & Execution",
  "title": "Real-Time State Streaming & UX",
  "script": "15 - Real-Time State Streaming & UX/topic_15_state_streaming.py",
  "summary": "Stream per-node state updates as they finish instead of blocking the user behind a single final response.",
  "points": [
    "app.stream(input, config, stream_mode='updates') yields each node's output the moment it completes.",
    "The graph compiles with MemorySaver() and interrupt_before=['human_gate'] to pause safely mid-stream.",
    "After update_state(config, {'code_approved': ...}), a second stream(None, config) resumes to END."
  ],
  "state": [
    "task: str",
    "messages: list",
    "code_approved: bool"
  ],
  "code": `app = workflow.compile(checkpointer=memory, interrupt_before=["human_gate"])

for output in app.stream(initial_input, config, stream_mode="updates"):
    ...
app.update_state(config, {"code_approved": True})
for output in app.stream(None, config, stream_mode="updates"):
    ...`,
  "takeaway": "Streaming updates eliminates dead-air spinners and integrates naturally with checkpointed interrupts.",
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
        "id": "c",
        "label": "coder",
        "kind": "node",
        "col": 1,
        "row": 0
      },
      {
        "id": "h",
        "label": "human_gate",
        "kind": "interrupt",
        "col": 2,
        "row": 0
      },
      {
        "id": "x",
        "label": "execute",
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
        "to": "c",
        "label": "stream 1"
      },
      {
        "from": "c",
        "to": "h",
        "label": "interrupt_before"
      },
      {
        "from": "h",
        "to": "x",
        "label": "stream 2"
      },
      {
        "from": "x",
        "to": "e"
      }
    ]
  }
});

window.TOPICS.push({
  "id": "09",
  "group": "Memory & Control",
  "title": "Time Travel (State Modification)",
  "script": "09 - Time Travel (State Modification)/topic_09_time_travel.py",
  "summary": "Inspect a checkpointed run, patch a corrupted state key mid-flight, and resume without restarting from scratch.",
  "points": [
    "fetch_node loads '500', then draft_node intentionally hallucinates 'Revenue is 5000.'",
    "With a checkpointer attached, get_state(config) retrieves the snapshot after the mistake.",
    "update_state(config, {'draft': 'Revenue is 500.'}) fixes the value, and invoke(None, config) resumes."
  ],
  "state": [
    "data: str",
    "draft: str",
    "status: str"
  ],
  "code": `# With a checkpointer compiled into app:
state = app.get_state(config)
app.update_state(config, {"draft": "Revenue is 500."})
app.invoke(None, config)`,
  "takeaway": "Checkpoints act like Ctrl+Z for long workflows: edit state at any step and replay from there.",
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
        "id": "f",
        "label": "fetch_node",
        "kind": "node",
        "col": 1,
        "row": 0
      },
      {
        "id": "d",
        "label": "draft_node",
        "kind": "node",
        "col": 2,
        "row": 0
      },
      {
        "id": "u",
        "label": "update_state",
        "kind": "interrupt",
        "col": 2,
        "row": 1
      },
      {
        "id": "n",
        "label": "send_node",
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
        "to": "f"
      },
      {
        "from": "f",
        "to": "d"
      },
      {
        "from": "d",
        "to": "n"
      },
      {
        "from": "d",
        "to": "u",
        "kind": "conditional",
        "label": "inspect & patch"
      },
      {
        "from": "u",
        "to": "n",
        "kind": "conditional",
        "label": "resume"
      },
      {
        "from": "n",
        "to": "e"
      }
    ]
  }
});

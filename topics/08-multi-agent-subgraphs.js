window.TOPICS.push({
  "id": "08",
  "group": "Memory & Control",
  "title": "Sub-Graphs & Multi-Agent Systems",
  "script": "08 - Sub-Graphs & Multi-Agent Systems/topic_08_multi_agent.py",
  "summary": "A central supervisor delegates work to specialist nodes and regains control after each step.",
  "points": [
    "supervisor checks completion flags (data_collected, code_written) and sets next_step.",
    "assign_task routes conditionally to researcher, developer, or __end__.",
    "Both specialist nodes point back to supervisor so orchestration stays centralized."
  ],
  "state": [
    "objective: str",
    "next_step: str",
    "data_collected: bool",
    "code_written: bool"
  ],
  "code": `workflow.add_conditional_edges("supervisor", assign_task)
workflow.add_edge("researcher", "supervisor")
workflow.add_edge("developer", "supervisor")`,
  "takeaway": "Hub-and-spoke routing keeps each worker focused on one job while one node owns workflow progress.",
  "diagram": {
    "nodes": [
      {
        "id": "s",
        "label": "START",
        "kind": "start",
        "col": 0,
        "row": 1
      },
      {
        "id": "sup",
        "label": "supervisor",
        "kind": "node",
        "col": 1,
        "row": 1
      },
      {
        "id": "res",
        "label": "researcher",
        "kind": "node",
        "col": 2,
        "row": 0
      },
      {
        "id": "dev",
        "label": "developer",
        "kind": "node",
        "col": 2,
        "row": 2
      },
      {
        "id": "e",
        "label": "END",
        "kind": "end",
        "col": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "s",
        "to": "sup"
      },
      {
        "from": "sup",
        "to": "res",
        "kind": "conditional",
        "label": "research",
        "bend": -32
      },
      {
        "from": "res",
        "to": "sup",
        "label": "report",
        "bend": -32
      },
      {
        "from": "sup",
        "to": "dev",
        "kind": "conditional",
        "label": "develop",
        "bend": 32
      },
      {
        "from": "dev",
        "to": "sup",
        "label": "report",
        "bend": 32
      },
      {
        "from": "sup",
        "to": "e",
        "kind": "conditional",
        "label": "finish"
      }
    ]
  }
});

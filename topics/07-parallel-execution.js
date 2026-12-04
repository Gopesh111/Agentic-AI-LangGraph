window.TOPICS.push({
  "id": "07",
  "group": "Memory & Control",
  "title": "Parallel Execution (Fan-out / Fan-in)",
  "script": "07 - Parallel Execution/topic_07_parallel_execution.py",
  "summary": "Run independent I/O nodes concurrently (fan-out) and join their outputs in a single downstream node (fan-in).",
  "points": [
    "Both web_search (2s) and db_query (1.5s) are registered as entry points and run in parallel.",
    "Each branch writes to its own state key (web_result and db_result) to avoid collisions.",
    "synthesizer waits until both branches finish, then combines the results."
  ],
  "state": [
    "query: str",
    "web_result: str",
    "db_result: str",
    "final_output: str"
  ],
  "code": `workflow.set_entry_point("web_search")
workflow.set_entry_point("db_query")
workflow.add_edge("web_search", "synthesizer")
workflow.add_edge("db_query", "synthesizer")`,
  "takeaway": "Parallel branches cut total latency down to the slowest branch instead of the sum of all branches.",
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
        "label": "web_search",
        "kind": "node",
        "col": 1,
        "row": 0
      },
      {
        "id": "d",
        "label": "db_query",
        "kind": "node",
        "col": 1,
        "row": 1
      },
      {
        "id": "y",
        "label": "synthesizer",
        "kind": "node",
        "col": 2,
        "row": 0.5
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
        "to": "w"
      },
      {
        "from": "s",
        "to": "d"
      },
      {
        "from": "w",
        "to": "y"
      },
      {
        "from": "d",
        "to": "y"
      },
      {
        "from": "y",
        "to": "e"
      }
    ]
  }
});

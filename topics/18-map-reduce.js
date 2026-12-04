window.TOPICS.push({
  "id": "18",
  "group": "RAG & Data Patterns",
  "title": "Map-Reduce Agent Pattern",
  "script": "18 - Map-Reduce Agent Pattern (Massive Document Processing)/topic_18_map_reduce.py",
  "summary": "Split large inputs into chunks, fan out dynamically with Send(), and reduce worker outputs into one report.",
  "points": [
    "chunking_node splits a large document into independent chunks.",
    "map_to_workers returns a list of Send('worker_node', {...}) calls—one parallel worker per chunk.",
    "worker_summaries uses Annotated[list[str], operator.add] so master_node receives every worker's result."
  ],
  "state": [
    "document: str",
    "chunks: list[str]",
    "worker_summaries: Annotated[list, add]",
    "final_report: str"
  ],
  "code": `def map_to_workers(state: MapReduceState):
    return [
        Send("worker_node", {"chunk": c, "worker_id": i + 1})
        for i, c in enumerate(state["chunks"])
    ]`,
  "takeaway": "LangGraph's Send API handles dynamic fan-out when the number of parallel tasks isn't fixed at compile time.",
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
        "id": "c",
        "label": "chunker",
        "kind": "node",
        "col": 1,
        "row": 1
      },
      {
        "id": "w1",
        "label": "worker_node #1",
        "kind": "node",
        "col": 2,
        "row": 0
      },
      {
        "id": "w2",
        "label": "worker_node #2",
        "kind": "node",
        "col": 2,
        "row": 1
      },
      {
        "id": "w3",
        "label": "worker_node #N",
        "kind": "node",
        "col": 2,
        "row": 2
      },
      {
        "id": "m",
        "label": "master_node",
        "kind": "node",
        "col": 3,
        "row": 1
      },
      {
        "id": "e",
        "label": "END",
        "kind": "end",
        "col": 4,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "s",
        "to": "c"
      },
      {
        "from": "c",
        "to": "w1",
        "kind": "conditional",
        "label": "Send"
      },
      {
        "from": "c",
        "to": "w2",
        "kind": "conditional",
        "label": "Send"
      },
      {
        "from": "c",
        "to": "w3",
        "kind": "conditional",
        "label": "Send"
      },
      {
        "from": "w1",
        "to": "m"
      },
      {
        "from": "w2",
        "to": "m"
      },
      {
        "from": "w3",
        "to": "m"
      },
      {
        "from": "m",
        "to": "e"
      }
    ]
  }
});

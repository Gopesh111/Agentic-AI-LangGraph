window.TOPICS.push({
  "id": "02",
  "group": "Foundations",
  "title": "Intro to LangGraph (Chains vs. Graphs)",
  "script": "02 - Intro to LangGraph (Chains vs Graphs)/topic_02_langgraph_basics.py",
  "summary": "Chains pass a single output forward and stop; LangGraph runs a state machine where nodes share a TypedDict.",
  "points": [
    "Linear chains lose earlier context unless you manually thread variables through every step.",
    "StateGraph defines a shared schema upfront, adds nodes as functions, and wires edges.",
    "compile() freezes the topology so invoke() executes from the entry point to END."
  ],
  "state": [
    "task: str",
    "processed_count: int"
  ],
  "code": `workflow = StateGraph(AgentState)
workflow.add_node("worker", worker_node)
workflow.set_entry_point("worker")
workflow.add_edge("worker", END)
app = workflow.compile()`,
  "takeaway": "Decoupling node logic from control flow lets you add loops and branches later without rewriting nodes.",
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
        "id": "w",
        "label": "worker",
        "kind": "node",
        "col": 1,
        "row": 0
      },
      {
        "id": "e",
        "label": "END",
        "kind": "end",
        "col": 2,
        "row": 0
      }
    ],
    "edges": [
      {
        "from": "s",
        "to": "w"
      },
      {
        "from": "w",
        "to": "e"
      }
    ]
  }
});

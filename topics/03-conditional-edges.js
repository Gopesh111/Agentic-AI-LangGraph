window.TOPICS.push({
  "id": "03",
  "group": "Foundations",
  "title": "Conditional Edges & Routing",
  "script": "03 - Conditional Edges & Routing/topic_03_conditional_edges.py",
  "summary": "A router function inspects state and dynamically chooses the next node—enabling self-correcting loops.",
  "points": [
    "writer_node drafts content and increments revisions; reviewer_node sets status to rejected or approved.",
    "router_logic reads state['status'] and returns either 'writer_node' or '__end__'.",
    "The script rejects when revisions < 2, then approves on the second pass."
  ],
  "state": [
    "draft: str",
    "status: str",
    "revisions: int"
  ],
  "code": `def router_logic(state: AgentState) -> Literal["writer_node", "__end__"]:
    if state["status"] == "rejected":
        return "writer_node"
    return "__end__"

workflow.add_conditional_edges("reviewer_node", router_logic)`,
  "takeaway": "Nodes update state; conditional edges inspect state and return only the next node name.",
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
        "label": "writer_node",
        "kind": "node",
        "col": 1,
        "row": 0
      },
      {
        "id": "r",
        "label": "reviewer_node",
        "kind": "node",
        "col": 2,
        "row": 0
      },
      {
        "id": "e",
        "label": "END",
        "kind": "end",
        "col": 3,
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
        "to": "r"
      },
      {
        "from": "r",
        "to": "w",
        "kind": "conditional",
        "label": "rejected",
        "bend": -86
      },
      {
        "from": "r",
        "to": "e",
        "kind": "conditional",
        "label": "approved"
      }
    ]
  }
});

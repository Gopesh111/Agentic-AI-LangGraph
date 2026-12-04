window.TOPICS.push({
  "id": "28",
  "group": "Evaluation & Orchestration",
  "title": "Multi-Agent Orchestration (Supervisor)",
  "script": "28 - Multi-Agent Orchestration (Supervisor Pattern)/topic_28_supervisor.py",
  "summary": "Use an LLM supervisor with structured routing output and completed-worker tracking to coordinate specialists.",
  "points": [
    "supervisor_node uses .with_structured_output(RouterConfig) to choose researcher, coder, or FINISH.",
    "Each worker appends its name to completed_workers so the supervisor doesn't loop back to finished roles.",
    "researcher gathers facts without coding; coder writes Python using the shared message history."
  ],
  "state": [
    "messages: Annotated[list, add_messages]",
    "next_node: str",
    "completed_workers: list[str]"
  ],
  "code": `class RouterConfig(BaseModel):
    next_worker: Literal["researcher", "coder", "FINISH"]

workflow.add_conditional_edges("supervisor", get_next_node, {
    "researcher": "researcher", "coder": "coder", END: END
})`,
  "takeaway": "Tracking completed workers in state gives an LLM supervisor reliable termination behavior.",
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
        "id": "cod",
        "label": "coder",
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
        "label": "done",
        "bend": -32
      },
      {
        "from": "sup",
        "to": "cod",
        "kind": "conditional",
        "label": "code",
        "bend": 32
      },
      {
        "from": "cod",
        "to": "sup",
        "label": "done",
        "bend": 32
      },
      {
        "from": "sup",
        "to": "e",
        "kind": "conditional",
        "label": "FINISH"
      }
    ]
  }
});

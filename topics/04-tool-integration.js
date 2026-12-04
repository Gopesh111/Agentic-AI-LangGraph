window.TOPICS.push({
  "id": "04",
  "group": "Foundations",
  "title": "Tool Integration (Giving Agents Hands)",
  "script": "04 - Tool Integration (Giving Agents Hands)/topic_04_tool_integration.py",
  "summary": "Separate deciding on a tool from running it: the agent sets a tool name, and a router sends control to the tool node.",
  "points": [
    "agent_brain inspects the query and writes tool_name ('calculator' or 'none') without computing anything.",
    "tool_router routes to calculator_tool when needed, or skips straight to END.",
    "calculator_tool writes tool_output back into state (the demo uses a keyword check stand-in)."
  ],
  "state": [
    "query: str",
    "tool_name: str",
    "tool_output: str"
  ],
  "code": `def tool_router(state: AgentState) -> Literal["calculator_tool", "__end__"]:
    if state["tool_name"] == "calculator":
        return "calculator_tool"
    return "__end__"

workflow.add_conditional_edges("agent_brain", tool_router)`,
  "takeaway": "Keep deterministic computation in dedicated tool nodes rather than relying on LLM text generation.",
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
        "id": "b",
        "label": "agent_brain",
        "kind": "node",
        "col": 1,
        "row": 0.5
      },
      {
        "id": "c",
        "label": "calculator_tool",
        "kind": "node",
        "col": 2,
        "row": 0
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
        "to": "b"
      },
      {
        "from": "b",
        "to": "c",
        "kind": "conditional",
        "label": "calculator"
      },
      {
        "from": "b",
        "to": "e",
        "kind": "conditional",
        "label": "none",
        "bend": 32
      },
      {
        "from": "c",
        "to": "e"
      }
    ]
  }
});

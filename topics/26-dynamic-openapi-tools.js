window.TOPICS.push({
  "id": "26",
  "group": "Production & Ops",
  "title": "Dynamic Tool Loading (OpenAPI Specs)",
  "script": "26 - Dynamic Tool Loading (Consuming OpenAPI Specs)/topic_26_openapi_tools.py",
  "summary": "Parse an OpenAPI spec at startup to generate StructuredTools and Pydantic argument schemas automatically.",
  "points": [
    "generate_tools_from_openapi walks spec['paths'], reading operationId, summary, and parameters.",
    "pydantic.create_model builds the input schema dynamically for each StructuredTool.",
    "agent_node binds those generated tools and loops with ToolNode via tools_condition."
  ],
  "state": [
    "messages: list"
  ],
  "code": `args_schema = create_model(f"{op_id}Schema", **fields) if fields else None
tool = StructuredTool.from_function(
    func=func_wrapper, name=op_id, description=..., args_schema=args_schema
)
workflow.add_conditional_edges("agent", tools_condition)`,
  "takeaway": "Generating tools from OpenAPI specs removes manual @tool boilerplate as backend APIs evolve.",
  "diagram": {
    "nodes": [
      {
        "id": "spec",
        "label": "OpenAPI Spec",
        "kind": "store",
        "col": 0,
        "row": 1
      },
      {
        "id": "s",
        "label": "START",
        "kind": "start",
        "col": 0,
        "row": 0
      },
      {
        "id": "a",
        "label": "agent",
        "kind": "node",
        "col": 1,
        "row": 0
      },
      {
        "id": "t",
        "label": "tools (ToolNode)",
        "kind": "node",
        "col": 2,
        "row": 0
      },
      {
        "id": "e",
        "label": "END",
        "kind": "end",
        "col": 1,
        "row": -1
      }
    ],
    "edges": [
      {
        "from": "spec",
        "to": "t",
        "kind": "conditional",
        "label": "create_model"
      },
      {
        "from": "s",
        "to": "a"
      },
      {
        "from": "a",
        "to": "t",
        "kind": "conditional",
        "label": "tool call",
        "bend": -32
      },
      {
        "from": "t",
        "to": "a",
        "label": "result",
        "bend": -32
      },
      {
        "from": "a",
        "to": "e",
        "kind": "conditional",
        "label": "done"
      }
    ]
  }
});

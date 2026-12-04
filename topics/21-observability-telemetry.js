window.TOPICS.push({
  "id": "21",
  "group": "Production & Ops",
  "title": "Observability & Telemetry (Tracing)",
  "script": "21 - Observability & Telemetry (Tracing Trajectories)/topic_21_telemetry.py",
  "summary": "Enable LangSmith tracing via environment variables and pass run metadata without modifying node logic.",
  "points": [
    "Setting LANGCHAIN_TRACING_V2='true' and LANGCHAIN_PROJECT automatically captures every node and LLM call.",
    "LLM tags (tags=['summarization_model']) make runs easy to filter in the tracing dashboard.",
    "invoke(state, config={'run_name': ..., 'metadata': ...}) attaches environment and tier context per run."
  ],
  "state": [
    "input_text: str",
    "context: str",
    "summary: str"
  ],
  "code": `os.environ["LANGCHAIN_TRACING_V2"] = "true"
os.environ["LANGCHAIN_PROJECT"] = "Agentic_AI_Series_T21"

config = {"run_name": "Q3_Report_Trace", "metadata": {"user_tier": "premium"}}
result = app.invoke(initial_state, config=config)`,
  "takeaway": "Instrument runs through config and environment flags so telemetry stays orthogonal to business logic.",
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
        "id": "r",
        "label": "retrieve",
        "kind": "node",
        "col": 1,
        "row": 0
      },
      {
        "id": "y",
        "label": "synthesize",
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
      },
      {
        "id": "ls",
        "label": "LangSmith Trace",
        "kind": "store",
        "col": 1.5,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "s",
        "to": "r"
      },
      {
        "from": "r",
        "to": "y"
      },
      {
        "from": "y",
        "to": "e"
      },
      {
        "from": "r",
        "to": "ls",
        "kind": "conditional",
        "label": "spans"
      },
      {
        "from": "y",
        "to": "ls",
        "kind": "conditional",
        "label": "tokens & tags"
      }
    ]
  }
});

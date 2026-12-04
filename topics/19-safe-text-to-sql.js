window.TOPICS.push({
  "id": "19",
  "group": "RAG & Data Patterns",
  "title": "Safe Text-to-SQL Agents",
  "script": "19 - Safe Text-to-SQL Agents (Read-Only & Schema Parsing)/topic_19_text_to_sql.py",
  "summary": "Inspect the schema first, run SQL safely, and loop database errors back to the SQL generator (capped at 3 retries).",
  "points": [
    "fetch_schema_node queries sqlite_master so generate_sql_node sees real table/column definitions.",
    "execute_sql_node runs the query and catches OperationalError into state['error'] (demo injects 1 error on retry 0).",
    "check_execution_status loops back to generate_sql with the error while retry_count < 3, then formats output."
  ],
  "state": [
    "question: str",
    "schema: str",
    "sql_query: str",
    "error: str",
    "db_results: list",
    "retry_count: int"
  ],
  "code": `def check_execution_status(state: SQLState):
    if state.get("error") and state["retry_count"] < 3:
        return "generate_sql"
    return "format_output"`,
  "takeaway": "Schema grounding + read-only execution + bounded SQL error loops make database agents reliable.",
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
        "id": "sc",
        "label": "schema",
        "kind": "node",
        "col": 1,
        "row": 0
      },
      {
        "id": "g",
        "label": "generate_sql",
        "kind": "node",
        "col": 2,
        "row": 0
      },
      {
        "id": "x",
        "label": "execute_sql",
        "kind": "node",
        "col": 3,
        "row": 0
      },
      {
        "id": "f",
        "label": "format_output",
        "kind": "node",
        "col": 4,
        "row": 0
      },
      {
        "id": "e",
        "label": "END",
        "kind": "end",
        "col": 5,
        "row": 0
      }
    ],
    "edges": [
      {
        "from": "s",
        "to": "sc"
      },
      {
        "from": "sc",
        "to": "g"
      },
      {
        "from": "g",
        "to": "x"
      },
      {
        "from": "x",
        "to": "g",
        "kind": "conditional",
        "label": "error (<3)",
        "bend": -86
      },
      {
        "from": "x",
        "to": "f",
        "kind": "conditional",
        "label": "ok / max"
      },
      {
        "from": "f",
        "to": "e"
      }
    ]
  }
});

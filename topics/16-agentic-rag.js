window.TOPICS.push({
  "id": "16",
  "group": "RAG & Data Patterns",
  "title": "Agentic RAG (Dynamic Retrieval Routing)",
  "script": "16 - Agentic RAG (Dynamic Retrieval Routing)/topic_16_agentic_rag.py",
  "summary": "Classify query intent first and route to the right source—vector store, SQL database, or web search.",
  "points": [
    "router_node uses .with_structured_output(RouteQuery) to pick vector_db, sql_db, or web_search.",
    "Only the selected retrieval node executes and populates state['context'].",
    "All three branches converge on generate_answer_node to produce a grounded answer."
  ],
  "state": [
    "question: str",
    "intent: str",
    "context: str",
    "answer: str"
  ],
  "code": `class RouteQuery(BaseModel):
    datasource: Literal["vector_db", "sql_db", "web_search"]

workflow.add_conditional_edges("router", route_to_tool, {
    "vector_db": "vector_db", "sql_db": "sql_db", "web_search": "web_search"
})`,
  "takeaway": "Routing before retrieving avoids searching unstructured docs for structured metrics or live news.",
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
        "id": "r",
        "label": "router",
        "kind": "node",
        "col": 1,
        "row": 1
      },
      {
        "id": "v",
        "label": "vector_db",
        "kind": "node",
        "col": 2,
        "row": 0
      },
      {
        "id": "q",
        "label": "sql_db",
        "kind": "node",
        "col": 2,
        "row": 1
      },
      {
        "id": "w",
        "label": "web_search",
        "kind": "node",
        "col": 2,
        "row": 2
      },
      {
        "id": "g",
        "label": "generate",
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
        "to": "r"
      },
      {
        "from": "r",
        "to": "v",
        "kind": "conditional",
        "label": "docs"
      },
      {
        "from": "r",
        "to": "q",
        "kind": "conditional",
        "label": "sql"
      },
      {
        "from": "r",
        "to": "w",
        "kind": "conditional",
        "label": "web"
      },
      {
        "from": "v",
        "to": "g"
      },
      {
        "from": "q",
        "to": "g"
      },
      {
        "from": "w",
        "to": "g"
      },
      {
        "from": "g",
        "to": "e"
      }
    ]
  }
});

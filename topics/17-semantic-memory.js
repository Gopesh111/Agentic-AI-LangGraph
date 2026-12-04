window.TOPICS.push({
  "id": "17",
  "group": "RAG & Data Patterns",
  "title": "Long-Term Semantic Memory (Vector-Backed)",
  "script": "17 - Long-Term Semantic Memory (Vector-Backed State)/topic_17_semantic_memory.py",
  "summary": "Store lasting user facts in a vector store via a tool and retrieve only relevant memories on future sessions.",
  "points": [
    "chatbot_node runs similarity_search(last_user_message, k=2) on InMemoryVectorStore and injects hits into the prompt.",
    "The LLM is bound with @tool save_to_memory(fact) to persist new preferences across cleared chats.",
    "tools_condition loops between chatbot and ToolNode whenever the model saves a memory."
  ],
  "state": [
    "messages: Annotated[list, add_messages]"
  ],
  "code": `@tool
def save_to_memory(fact: str) -> str:
    vector_store.add_texts([fact])
    return f"Saved memory: {fact}"

workflow.add_conditional_edges("chatbot", tools_condition)
workflow.add_edge("tools", "chatbot")`,
  "takeaway": "Semantic retrieval scales across months of sessions without stuffing full history into every prompt.",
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
        "id": "c",
        "label": "chatbot",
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
        "id": "v",
        "label": "Vector Store",
        "kind": "store",
        "col": 1,
        "row": 1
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
        "from": "s",
        "to": "c"
      },
      {
        "from": "c",
        "to": "t",
        "kind": "conditional",
        "label": "tool call",
        "bend": -32
      },
      {
        "from": "t",
        "to": "c",
        "label": "saved",
        "bend": -32
      },
      {
        "from": "c",
        "to": "v",
        "kind": "conditional",
        "label": "retrieve k=2"
      },
      {
        "from": "c",
        "to": "e",
        "kind": "conditional",
        "label": "final reply"
      }
    ]
  }
});

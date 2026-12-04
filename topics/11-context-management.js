window.TOPICS.push({
  "id": "11",
  "group": "Reliability & Execution",
  "title": "Context Management (Memory Summarization)",
  "script": "11 - Context Management (Memory Summarization)/topic_11_memory_manager.py",
  "summary": "Use a conditional entry point to compress old chat history whenever message count crosses a threshold.",
  "points": [
    "check_memory_limit inspects len(chat_history) before any node runs.",
    "If > 5 messages, control routes to summarizer, which updates summary and keeps only the last 2 messages.",
    "Otherwise, the graph routes directly to agent with zero extra summarization latency."
  ],
  "state": [
    "chat_history: List[str]",
    "summary: str",
    "latest_query: str"
  ],
  "code": `workflow.set_conditional_entry_point(
    check_memory_limit,
    {"summarizer": "summarizer", "agent": "agent"}
)
workflow.add_edge("summarizer", "agent")`,
  "takeaway": "Trimming + summarizing older turns keeps token usage flat in long-running conversations.",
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
        "id": "m",
        "label": "summarizer",
        "kind": "node",
        "col": 1,
        "row": 0
      },
      {
        "id": "a",
        "label": "agent",
        "kind": "node",
        "col": 2,
        "row": 0.5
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
        "to": "m",
        "kind": "conditional",
        "label": "len > 5"
      },
      {
        "from": "s",
        "to": "a",
        "kind": "conditional",
        "label": "len <= 5",
        "bend": 32
      },
      {
        "from": "m",
        "to": "a"
      },
      {
        "from": "a",
        "to": "e"
      }
    ]
  }
});

window.TOPICS.push({
  "id": "25",
  "group": "Production & Ops",
  "title": "Multi-Tenant Architecture (Scaling Threads)",
  "script": "25 - Multi-Tenant Architecture (Scaling Threads)/topic_25_multi_tenant.py",
  "summary": "Isolate concurrent users on one compiled graph by passing a unique thread_id per tenant session.",
  "points": [
    "The graph compiles once with checkpointer=MemorySaver() (or PostgresSaver/RedisSaver in production).",
    "Alice ('session_alice_001') and Bob ('session_bob_999') invoke the same app instance.",
    "Each thread_id loads only its own message history, preventing cross-tenant context leaks."
  ],
  "state": [
    "messages: Annotated[list, add_messages]"
  ],
  "code": `app = workflow.compile(checkpointer=MemorySaver())

config_alice = {"configurable": {"thread_id": "session_alice_001"}}
config_bob   = {"configurable": {"thread_id": "session_bob_999"}}
app.invoke({"messages": [HumanMessage(content=...)]}, config=config_alice)`,
  "takeaway": "One compiled graph serves many users safely as long as every call scopes its state with a unique thread_id.",
  "diagram": {
    "nodes": [
      {
        "id": "ta",
        "label": "thread: alice_001",
        "kind": "store",
        "col": 0,
        "row": 0
      },
      {
        "id": "tb",
        "label": "thread: bob_999",
        "kind": "store",
        "col": 0,
        "row": 1
      },
      {
        "id": "a",
        "label": "agent (shared app)",
        "kind": "node",
        "col": 1.5,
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
        "from": "ta",
        "to": "a",
        "label": "isolated state"
      },
      {
        "from": "tb",
        "to": "a",
        "label": "isolated state"
      },
      {
        "from": "a",
        "to": "e"
      }
    ]
  }
});

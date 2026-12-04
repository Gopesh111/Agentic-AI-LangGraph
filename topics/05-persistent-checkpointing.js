window.TOPICS.push({
  "id": "05",
  "group": "Memory & Control",
  "title": "Persistent Checkpointing (Memory)",
  "script": "05 - Persistent Checkpointing (Memory)/topic_05_memory.py",
  "summary": "Checkpointing persists graph state per thread_id so future invocations resume with prior context.",
  "points": [
    "Each invoke() normally starts fresh; a checkpointer reloads the last saved state for a thread.",
    "memory_manager splits reads ('my name' queries return state) from writes (appends to memory_bank).",
    "The script simulates turn-2 persistence by passing memory_bank=['Gopesh'] directly into the second invoke."
  ],
  "state": [
    "user_input: str",
    "memory_bank: list[str]"
  ],
  "code": `def memory_manager(state: AgentState):
    if "my name" in state["user_input"].lower():
        return state
    return {
        "user_input": state["user_input"],
        "memory_bank": state["memory_bank"] + ["Gopesh"]
    }`,
  "takeaway": "Checkpointing changes what state arrives at START without complicating the graph edges.",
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
        "id": "m",
        "label": "memory_manager",
        "kind": "node",
        "col": 1,
        "row": 0
      },
      {
        "id": "e",
        "label": "END",
        "kind": "end",
        "col": 2,
        "row": 0
      },
      {
        "id": "t",
        "label": "Thread Checkpoint",
        "kind": "store",
        "col": 1,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "s",
        "to": "m"
      },
      {
        "from": "m",
        "to": "e"
      },
      {
        "from": "m",
        "to": "t",
        "kind": "conditional",
        "label": "save / load"
      }
    ]
  }
});

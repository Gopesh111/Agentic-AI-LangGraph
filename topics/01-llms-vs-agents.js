window.TOPICS.push({
  "id": "01",
  "group": "Foundations",
  "title": "LLMs vs. Agents (The ReAct Loop)",
  "script": "01 - LLMs vs. Agents (The ReAct Loop)/topic_01_react_agent.py",
  "summary": "A plain LLM guesses in one shot; an agent cycles through Reason, Act, and Observe using shared state.",
  "points": [
    "LLMs hallucinate on deterministic work like exact math because talking is their only move.",
    "ReAct splits work into thinking (Reason), calling a tool (Act), and reading the result (Observe).",
    "In the script, topic_01_react_agent.py compiles a minimal 1-node graph (worker -> END) to introduce state updates."
  ],
  "state": [
    "task: str",
    "processed_count: int"
  ],
  "code": `class AgentState(TypedDict):
    task: str
    processed_count: int

def worker_node(state: AgentState):
    return {
        "task": state["task"] + " -> [DONE]",
        "processed_count": state["processed_count"] + 1
    }`,
  "takeaway": "Nodes read shared state and return only the keys they update; the graph merges those changes.",
  "diagram": {
    "note": "Conceptual ReAct loop (the script itself runs a single worker -> END pass).",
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
        "label": "Reason",
        "kind": "node",
        "col": 1,
        "row": 0
      },
      {
        "id": "a",
        "label": "Act",
        "kind": "node",
        "col": 2,
        "row": 0
      },
      {
        "id": "o",
        "label": "Observe",
        "kind": "node",
        "col": 2,
        "row": 1
      },
      {
        "id": "e",
        "label": "END",
        "kind": "end",
        "col": 1,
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
        "to": "a",
        "kind": "conditional",
        "label": "needs tool"
      },
      {
        "from": "a",
        "to": "o",
        "label": "run"
      },
      {
        "from": "o",
        "to": "r",
        "label": "re-evaluate",
        "bend": -42
      },
      {
        "from": "r",
        "to": "e",
        "kind": "conditional",
        "label": "done"
      }
    ]
  }
});

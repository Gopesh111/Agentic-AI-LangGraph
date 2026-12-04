window.TOPICS.push({
  "id": "23",
  "group": "Production & Ops",
  "title": "Security & Guardrails (Prompt Injection)",
  "script": "23 - Security & Guardrails (Preventing Prompt Injection)/topic_23_guardrails.py",
  "summary": "Place a fast classifier firewall before the main agent to block prompt injection and jailbreak inputs.",
  "points": [
    "guardrail_node runs a temperature=0 security check returning SAFE or MALICIOUS: <reason>.",
    "security_router forwards only is_safe=True inputs to core_agent_node.",
    "Unsafe inputs immediately halt at END without ever reaching core prompts or tools."
  ],
  "state": [
    "user_input: str",
    "is_safe: bool",
    "rejection_reason: str",
    "final_response: str"
  ],
  "code": `def security_router(state: SecurityState):
    if state["is_safe"]:
        return "core_agent"
    return END`,
  "takeaway": "Treat input screening as an isolated upstream gate rather than relying on the main agent's system prompt.",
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
        "id": "g",
        "label": "guardrail",
        "kind": "interrupt",
        "col": 1,
        "row": 0.5
      },
      {
        "id": "a",
        "label": "core_agent",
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
        "to": "g"
      },
      {
        "from": "g",
        "to": "a",
        "kind": "conditional",
        "label": "SAFE"
      },
      {
        "from": "g",
        "to": "e",
        "kind": "conditional",
        "label": "MALICIOUS",
        "bend": 32
      },
      {
        "from": "a",
        "to": "e"
      }
    ]
  }
});

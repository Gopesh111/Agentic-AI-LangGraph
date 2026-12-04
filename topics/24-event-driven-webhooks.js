window.TOPICS.push({
  "id": "24",
  "group": "Production & Ops",
  "title": "Event-Driven Agents (Webhook Triggers)",
  "script": "24 - Event-Driven Agents (Webhook Triggers)/topic_24_webhooks.py",
  "summary": "Expose a compiled LangGraph workflow behind a FastAPI endpoint so external events trigger runs automatically.",
  "points": [
    "FastAPI exposes POST /webhook/github and ignores events where action != 'opened'.",
    "Valid issue payloads map title, body, and author into initial_state and invoke agent_app.",
    "The graph runs analyze -> review -> action -> END and returns the action status as JSON."
  ],
  "state": [
    "issue_title: str",
    "issue_body: str",
    "author: str",
    "analysis: str",
    "action_taken: str"
  ],
  "code": `@app.post("/webhook/github")
async def github_webhook(payload: IssuePayload):
    if payload.action != "opened":
        return {"status": "ignored"}
    result = agent_app.invoke(initial_state)
    return {"status": "success", "action": result["action_taken"]}`,
  "takeaway": "Wrapping agent_app.invoke() in an HTTP handler turns a chat script into an automated backend service.",
  "diagram": {
    "nodes": [
      {
        "id": "w",
        "label": "Webhook POST",
        "kind": "store",
        "col": 0,
        "row": 0
      },
      {
        "id": "s",
        "label": "START",
        "kind": "start",
        "col": 1,
        "row": 0
      },
      {
        "id": "an",
        "label": "analyze",
        "kind": "node",
        "col": 2,
        "row": 0
      },
      {
        "id": "rv",
        "label": "review",
        "kind": "interrupt",
        "col": 3,
        "row": 0
      },
      {
        "id": "ac",
        "label": "action",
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
        "from": "w",
        "to": "s",
        "label": "opened"
      },
      {
        "from": "s",
        "to": "an"
      },
      {
        "from": "an",
        "to": "rv"
      },
      {
        "from": "rv",
        "to": "ac"
      },
      {
        "from": "ac",
        "to": "e"
      }
    ]
  }
});

window.TOPICS.push({
  "id": "12",
  "group": "Reliability & Execution",
  "title": "Structured Outputs (Pydantic Enforced JSON)",
  "script": "12 - Structured Outputs (Pydantic Enforced JSON)/topic_12_structured_output.py",
  "summary": "Bind a Pydantic BaseModel to the LLM so downstream code receives typed JSON instead of fragile prose.",
  "points": [
    "UserExtraction defines exact field names, types (str, int, list[str]), and descriptions.",
    "In production, llm.with_structured_output(UserExtraction) enforces the schema at generation time.",
    "The script demonstrates the pattern by extracting typed fields into state['parsed_data']."
  ],
  "state": [
    "raw_text: str",
    "parsed_data: dict"
  ],
  "code": `class UserExtraction(BaseModel):
    name: str
    age: int
    skills: list[str]

# structured = llm.with_structured_output(UserExtraction)`,
  "takeaway": "Schema enforcement at the model boundary eliminates brittle regex/JSON cleanup downstream.",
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
        "id": "x",
        "label": "extract_data",
        "kind": "node",
        "col": 1,
        "row": 0
      },
      {
        "id": "p",
        "label": "UserExtraction",
        "kind": "store",
        "col": 1,
        "row": 1
      },
      {
        "id": "e",
        "label": "END",
        "kind": "end",
        "col": 2,
        "row": 0
      }
    ],
    "edges": [
      {
        "from": "s",
        "to": "x"
      },
      {
        "from": "x",
        "to": "p",
        "kind": "conditional",
        "label": "schema"
      },
      {
        "from": "x",
        "to": "e"
      }
    ]
  }
});

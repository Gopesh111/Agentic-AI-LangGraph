window.TOPICS.push({
  "id": "27",
  "group": "Evaluation & Orchestration",
  "title": "Automated Evaluation (LLM-as-a-Judge)",
  "script": "27 - Automated Evaluation (LLM-as-a-Judge)/topic_27_llm_evaluator.py",
  "summary": "Score agent outputs against reference facts using a structured Judge LLM inside an automated test suite.",
  "points": [
    "This script is a standalone CI/CD evaluation pipeline (not a StateGraph).",
    "EvaluationResult enforces score (1–5), passed (bool), and reason (str) via .with_structured_output().",
    "run_evaluation loops over test cases, compares agent_response to reference_fact, and reports pass/fail totals."
  ],
  "state": [
    "EvaluationResult(score: int, passed: bool, reason: str)"
  ],
  "code": `judge = ChatOpenAI(model="gpt-4o-mini", temperature=0).with_structured_output(EvaluationResult)
result = judge.invoke(prompt)  # compares agent_response vs reference_fact`,
  "takeaway": "Automated rubric grading catches prompt and workflow regressions before deployment.",
  "diagram": {
    "note": "Standalone evaluation pipeline (not a LangGraph StateGraph).",
    "nodes": [
      {
        "id": "tc",
        "label": "Test Cases",
        "kind": "store",
        "col": 0,
        "row": 0
      },
      {
        "id": "ag",
        "label": "Agent Response",
        "kind": "node",
        "col": 1,
        "row": 0
      },
      {
        "id": "jg",
        "label": "Judge LLM",
        "kind": "node",
        "col": 2,
        "row": 0
      },
      {
        "id": "rp",
        "label": "Pass / Score Report",
        "kind": "end",
        "col": 3,
        "row": 0
      }
    ],
    "edges": [
      {
        "from": "tc",
        "to": "ag"
      },
      {
        "from": "ag",
        "to": "jg",
        "label": "with reference"
      },
      {
        "from": "jg",
        "to": "rp",
        "label": "Pydantic score"
      }
    ]
  }
});

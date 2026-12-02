import os
from pydantic import BaseModel, Field
from langchain_openai import ChatOpenAI


# ==========================================================
# 1. Evaluation Schema
# ==========================================================

class EvaluationResult(BaseModel):
    score: int = Field(
        description="Overall score from 1 to 5."
    )

    passed: bool = Field(
        description="True if the response meets the evaluation threshold."
    )

    reason: str = Field(
        description="Short explanation for the assigned score."
    )


# ==========================================================
# 2. Judge LLM
# ==========================================================

def evaluate_response(
    query: str,
    agent_response: str,
    reference_fact: str,
) -> EvaluationResult:

    judge = ChatOpenAI(
        model="gpt-4o-mini",
        temperature=0
    ).with_structured_output(EvaluationResult)

    prompt = f"""
You are an impartial evaluator.

Evaluate the Agent Response using the following rubric.

Scoring:
5 = Correct, complete, and grounded.
4 = Mostly correct with minor issues.
3 = Partially correct.
2 = Contains unsupported information or misses key facts.
1 = Incorrect or misleading.

Guidelines:
- Focus on factual correctness.
- Compare against the reference fact.
- Ignore harmless wording differences.
- Keep the explanation concise.

User Query:
{query}

Reference Fact:
{reference_fact}

Agent Response:
{agent_response}
"""

    print(f"[Judge] Evaluating: {query}")

    return judge.invoke(prompt)


# ==========================================================
# 3. Evaluation Pipeline
# ==========================================================

def run_evaluation():

    print("\nTOPIC 27: AUTOMATED EVALUATION (LLM-AS-A-JUDGE)\n")

    test_cases = [

        {
            "id": "TC-01",
            "query": "How do I cancel my subscription?",
            "reference_fact":
                "Users must navigate to the Billing Settings page.",
            "agent_response":
                "Open Billing Settings in your dashboard and click Cancel Subscription."
        },

        {
            "id": "TC-02",
            "query": "What is the capital of France?",
            "reference_fact":
                "Paris",
            "agent_response":
                "The capital of France is Berlin."
        }

    ]

    total_score = 0
    passed_tests = 0

    print("[PIPELINE] Starting evaluation suite\n")

    for case in test_cases:

        print("-" * 60)

        print(f"[TEST] {case['id']}")
        print(f"[Query] {case['query']}")

        # Replace this sample response with your actual
        # LangGraph / LangChain agent invocation.
        #
        # Example:
        # response = graph.invoke(...)
        #
        # agent_response = response["output"]

        print(f"[Agent] {case['agent_response']}")

        result = evaluate_response(
            case["query"],
            case["agent_response"],
            case["reference_fact"]
        )

        total_score += result.score

        if result.passed:
            passed_tests += 1

        status = "PASS" if result.passed else "FAIL"

        print(
            f"[Judge] {status} | "
            f"Score: {result.score}/5 | "
            f"{result.reason}"
        )

    print("-" * 60)

    average_score = total_score / len(test_cases)

    print("\nEvaluation Summary")
    print("────────────────────────────────────────")
    print(f"Total Tests     : {len(test_cases)}")
    print(f"Passed          : {passed_tests}")
    print(f"Failed          : {len(test_cases)-passed_tests}")
    print(f"Average Score   : {average_score:.2f} / 5.00")

    if passed_tests == len(test_cases):
        print("Pipeline Status : PASSED")
    else:
        print("Pipeline Status : FAILED")

    print("────────────────────────────────────────\n")


# ==========================================================
# 4. Entry Point
# ==========================================================

if __name__ == "__main__":
    run_evaluation()

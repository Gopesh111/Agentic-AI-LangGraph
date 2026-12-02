import os
from typing import Annotated, Literal, TypedDict

from pydantic import BaseModel, Field
from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, SystemMessage
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages

# Ensure your API key is set before running
# os.environ["OPENAI_API_KEY"] = "your-api-key-here"

# ------------------------------------------------------------------
# 1. Define the State
# ------------------------------------------------------------------
class AgentState(TypedDict):
    messages: Annotated[list, add_messages]
    next_node: str
    completed_workers: list[str]


# ------------------------------------------------------------------
# 2. Define the Routing Schema
# ------------------------------------------------------------------
class RouterConfig(BaseModel):
    """Decide which worker should act next or if execution is complete."""

    next_worker: Literal["researcher", "coder", "FINISH"] = Field(
        description=(
            "Route to researcher if information gathering is needed. "
            "Route to coder if coding is needed. "
            "Route to FINISH if everything is complete."
        )
    )


# ------------------------------------------------------------------
# 3. Supervisor Node
# ------------------------------------------------------------------
def supervisor_node(state: AgentState):
    print("\n[Supervisor] Analyzing workflow state...")

    llm = ChatOpenAI(
        model="gpt-4o-mini",
        temperature=0,
    )

    structured_llm = llm.with_structured_output(RouterConfig)

    completed = state.get("completed_workers", [])

    sys_prompt = f"""
You are a Supervisor Agent managing two workers:

1. researcher
2. coder

Completed workers: {completed}

Routing Rules:

- If research has not been completed, route to researcher.
- If research is complete and coding is still required, route to coder.
- If both research and coding are complete, route to FINISH.
- Never send a completed worker the same task again.
"""

    messages = [SystemMessage(content=sys_prompt)] + state["messages"]

    decision = structured_llm.invoke(messages)

    print(f"[Supervisor] Routing task to: {decision.next_worker.upper()}")

    return {"next_node": decision.next_worker}


# ------------------------------------------------------------------
# 4. Researcher Node
# ------------------------------------------------------------------
def researcher_node(state: AgentState):
    print("[Researcher] Processing information request...")

    llm = ChatOpenAI(
        model="gpt-4o-mini",
        temperature=0,
    )

    sys_prompt = (
        "You are an expert researcher. "
        "Answer the user's query with accurate facts and relevant data. "
        "Do not write code."
    )

    messages = [SystemMessage(content=sys_prompt)] + state["messages"]

    response = llm.invoke(messages)

    completed = state.get("completed_workers", []).copy()

    if "researcher" not in completed:
        completed.append("researcher")

    return {
        "messages": [response],
        "completed_workers": completed,
    }


# ------------------------------------------------------------------
# 5. Coder Node
# ------------------------------------------------------------------
def coder_node(state: AgentState):
    print("[Coder] Generating Python code...")

    llm = ChatOpenAI(
        model="gpt-4o-mini",
        temperature=0,
    )

    sys_prompt = (
        "You are an expert Python developer. "
        "Write clean, readable, and bug-free Python code using the "
        "available conversation context."
    )

    messages = [SystemMessage(content=sys_prompt)] + state["messages"]

    response = llm.invoke(messages)

    completed = state.get("completed_workers", []).copy()

    if "coder" not in completed:
        completed.append("coder")

    return {
        "messages": [response],
        "completed_workers": completed,
    }


# ------------------------------------------------------------------
# 6. Conditional Routing
# ------------------------------------------------------------------
def get_next_node(state: AgentState):
    if state["next_node"] == "FINISH":
        return END

    return state["next_node"]


# ------------------------------------------------------------------
# 7. Build the Graph
# ------------------------------------------------------------------
workflow = StateGraph(AgentState)

workflow.add_node("supervisor", supervisor_node)
workflow.add_node("researcher", researcher_node)
workflow.add_node("coder", coder_node)

workflow.add_edge(START, "supervisor")

workflow.add_conditional_edges(
    "supervisor",
    get_next_node,
    {
        "researcher": "researcher",
        "coder": "coder",
        END: END,
    },
)

workflow.add_edge("researcher", "supervisor")
workflow.add_edge("coder", "supervisor")

app = workflow.compile()


# ------------------------------------------------------------------
# 8. Execution
# ------------------------------------------------------------------
if __name__ == "__main__":

    print("\nTOPIC 28: MULTI-AGENT ORCHESTRATION (SUPERVISOR PATTERN)\n")

    test_query = (
        "Find out the top 3 biggest tech acquisitions of 2023, "
        "and then write a Python script to put them in a JSON file."
    )

    print(f"User: {test_query}\n")
    print("-" * 60)

    initial_state = {
        "messages": [HumanMessage(content=test_query)],
        "completed_workers": [],
    }

    result = app.invoke(initial_state)

    print("-" * 60)
    print("\nFinal Compiled Conversation:\n")

    for msg in result["messages"]:
        if isinstance(msg, HumanMessage):
            continue

        print(msg.content)
        print()

    print("Completed Workers:", result["completed_workers"])

from typing import TypedDict

from langgraph.checkpoint.memory import MemorySaver
from langgraph.graph import END, START, StateGraph


# ==========================================================
# 1. Workflow State
# ==========================================================

class HITLState(TypedDict):
    task: str
    drafted_action: str
    approval_status: str
    final_result: str


# ==========================================================
# 2. Workflow Nodes
# ==========================================================

def planner_node(state: HITLState):
    print("[Planner] Preparing proposed action...")

    proposed_action = (
        "ALTER TABLE users "
        "ADD COLUMN user_role VARCHAR(50);"
    )

    return {
        "drafted_action": proposed_action,
        "approval_status": "pending",
    }


def execute_node(state: HITLState):
    print("[Executor] Executing approved action...")

    return {
        "final_result": "Workflow completed successfully."
    }


def rejection_handler_node(state: HITLState):
    print("[System] Approval rejected.")

    return {
        "final_result": "Workflow terminated without execution."
    }


# ==========================================================
# 3. Routing Logic
# ==========================================================

def route_after_review(state: HITLState):
    if state["approval_status"] == "approved":
        return "execute"

    return "rejection_handler"


# ==========================================================
# 4. Build Workflow
# ==========================================================

workflow = StateGraph(HITLState)

workflow.add_node("planner", planner_node)
workflow.add_node("execute", execute_node)
workflow.add_node("rejection_handler", rejection_handler_node)

workflow.add_edge(START, "planner")

workflow.add_conditional_edges(
    "planner",
    route_after_review,
    {
        "execute": "execute",
        "rejection_handler": "rejection_handler",
    },
)

workflow.add_edge("execute", END)
workflow.add_edge("rejection_handler", END)

memory = MemorySaver()

app = workflow.compile(
    checkpointer=memory,
    interrupt_after=["planner"],
)


# ==========================================================
# 5. Execution
# ==========================================================

if __name__ == "__main__":

    print("\nTOPIC 29: HUMAN-IN-THE-LOOP (BREAKPOINTS)\n")

    config = {
        "configurable": {
            "thread_id": "demo-session"
        }
    }

    initial_state = {
        "task": "Add user_role column",
        "drafted_action": "",
        "approval_status": "pending",
        "final_result": "",
    }

    print("User Request")
    print("Update the database schema to include user_role.\n")

    print("-" * 60)

    # Execute until the approval checkpoint
    app.invoke(initial_state, config=config)

    state = app.get_state(config).values

    print("\n[Approval Required]")
    print("Checkpoint persisted.\n")

    print("Proposed Action")
    print(state["drafted_action"])
    print()

    decision = input("Approve action? (y/n): ")

    print("-" * 60)

    if decision.lower() == "y":
        app.update_state(
            config,
            {"approval_status": "approved"},
        )
    else:
        app.update_state(
            config,
            {"approval_status": "rejected"},
        )

    # Continue workflow from the saved checkpoint
    result = app.invoke(None, config=config)

    print("\nWorkflow Result")
    print(result["final_result"])

import os
import json
from typing import TypedDict, Any
from langchain_core.tools import StructuredTool
from pydantic import BaseModel, create_model
from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage
from langgraph.graph import StateGraph, START, END
from langgraph.prebuilt import ToolNode, tools_condition

# Ensure your API key is set before running
# os.environ["OPENAI_API_KEY"] = "your-api-key-here"

# --- 1. Mock OpenAPI Specification ---
# In production, you would fetch this via requests.get("https://api.company.com/swagger.json")
mock_openapi_spec = {
    "openapi": "3.0.0",
    "info": {"title": "User Management API", "version": "1.0.0"},
    "paths": {
        "/users/{user_id}": {
            "get": {
                "summary": "Get user details by ID",
                "operationId": "getUserById",
                "parameters": [
                    {"name": "user_id", "in": "path", "required": True, "schema": {"type": "integer"}}
                ]
            }
        },
        "/server/status": {
            "get": {
                "summary": "Check server health status",
                "operationId": "getServerStatus"
            }
        }
    }
}

# --- 2. Dynamic Tool Factory ---
def execute_dynamic_request(endpoint: str, method: str, **kwargs) -> str:
    """Mock execution of the actual HTTP request."""
    print(f"\n[Network] Executing {method.upper()} request to {endpoint} with args: {kwargs}")
    
    # Mocking backend responses
    if "users" in endpoint:
        return json.dumps({"user_id": kwargs.get("user_id"), "name": "Alice", "status": "Active"})
    elif "status" in endpoint:
        return json.dumps({"status": "Healthy", "uptime": "99.9%"})
    return "Unknown endpoint"

def generate_tools_from_openapi(spec: dict) -> list[StructuredTool]:
    """Parses OpenAPI spec and generates LangChain tools on the fly."""
    dynamic_tools = []
    
    print("[Tool_Factory] Parsing OpenAPI spec and registering tools...")
    
    for path, methods in spec.get("paths", {}).items():
        for method, details in methods.items():
            op_id = details.get("operationId", "unknown_op")
            summary = details.get("summary", "No description provided.")
            
            # Create dynamic Pydantic schema for parameters (simplified for demo)
            fields = {}
            for param in details.get("parameters", []):
                param_name = param["name"]
                # Defaulting to int for this demo, in real life you map OpenAPI types to Python types
                fields[param_name] = (int, ...)
                
            args_schema = create_model(f"{op_id}Schema", **fields) if fields else None
            
            # Create the dynamic function wrapper
            def func_wrapper(endpoint=path, req_method=method, **kwargs):
                return execute_dynamic_request(endpoint, req_method, **kwargs)
            
            # Build the LangChain Structured Tool
            tool = StructuredTool.from_function(
                func=func_wrapper,
                name=op_id,
                description=f"Endpoint: {path} | Method: {method.upper()} | {summary}",
                args_schema=args_schema
            )
            dynamic_tools.append(tool)
            print(f"[Tool_Factory] Registered dynamic tool: {op_id}")
            
    return dynamic_tools

# Generate the tools!
generated_tools = generate_tools_from_openapi(mock_openapi_spec)

# --- 3. Define the State ---
class AgentState(TypedDict):
    messages: list

# --- 4. Define the Agent Node ---
def agent_node(state: AgentState):
    print("[Agent] Analyzing request and selecting tools...")
    llm = ChatOpenAI(model="gpt-3.5-turbo", temperature=0)
    # Bind the dynamically generated tools to the LLM
    llm_with_tools = llm.bind_tools(generated_tools)
    
    response = llm_with_tools.invoke(state["messages"])
    return {"messages": [response]}

# --- 5. Build the Graph ---
workflow = StateGraph(AgentState)

workflow.add_node("agent", agent_node)
workflow.add_node("tools", ToolNode(generated_tools))

workflow.add_edge(START, "agent")
workflow.add_conditional_edges("agent", tools_condition)
workflow.add_edge("tools", "agent")

app = workflow.compile()

# --- 6. Execution & Testing ---
if __name__ == "__main__":
    print("\nTOPIC 26: DYNAMIC TOOL LOADING (OPENAPI)\n")
    
    test_query = "Can you fetch the details for user_id 42?"
    print(f"User: '{test_query}'\n")
    
    result = app.invoke({"messages": [HumanMessage(content=test_query)]})
    
    print("-" * 60)
    print("\nFinal Agent Response:")
    print(result["messages"][-1].content)
    print()

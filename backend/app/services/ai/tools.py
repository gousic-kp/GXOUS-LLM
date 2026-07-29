import math
import datetime
from typing import Dict, Any, List, Callable
from pydantic import BaseModel
from app.core.logging import logger

class ToolDefinition(BaseModel):
    name: str
    description: str
    parameters: Dict[str, Any]

class ToolExecutor:
    def __init__(self):
        self.tools: Dict[str, Callable] = {}
        self.definitions: List[ToolDefinition] = []
        self._register_default_tools()

    def register_tool(self, name: str, description: str, parameters: Dict[str, Any], func: Callable):
        self.tools[name] = func
        self.definitions.append(ToolDefinition(name=name, description=description, parameters=parameters))

    def _register_default_tools(self):
        # Tool 1: Calculator
        def calculator(expression: str) -> str:
            try:
                # Safe evaluation for math expressions
                allowed_names = {"sqrt": math.sqrt, "sin": math.sin, "cos": math.cos, "tan": math.tan, "pi": math.pi, "pow": math.pow}
                result = eval(expression, {"__builtins__": None}, allowed_names)
                return f"Calculation Result: {result}"
            except Exception as e:
                return f"Calculator Error: {str(e)}"

        self.register_tool(
            name="calculator",
            description="Evaluate mathematical expressions safely",
            parameters={
                "type": "object",
                "properties": {"expression": {"type": "string", "description": "Mathematical expression e.g. 'pow(2, 10)'"}},
                "required": ["expression"],
            },
            func=calculator
        )

        # Tool 2: Current Time
        def get_current_time() -> str:
            now = datetime.datetime.now()
            return f"Current System Time: {now.strftime('%Y-%m-%d %H:%M:%S UTC')}"

        self.register_tool(
            name="get_current_time",
            description="Get the current real-time UTC timestamp",
            parameters={"type": "object", "properties": {}},
            func=get_current_time
        )

        # Tool 3: Web Search Simulator
        def web_search(query: str) -> str:
            return f"Search results for '{query}': [1] Official GXOUS LLM Architecture Documentation, [2] OpenLLM Studio Release Notes v2.0."

        self.register_tool(
            name="web_search",
            description="Search the web for up-to-date real-time knowledge",
            parameters={
                "type": "object",
                "properties": {"query": {"type": "string", "description": "Search query"}},
                "required": ["query"],
            },
            func=web_search
        )

    def execute_tool(self, tool_name: str, arguments: Dict[str, Any]) -> str:
        if tool_name in self.tools:
            try:
                logger.info("executing_tool", tool=tool_name, args=arguments)
                return self.tools[tool_name](**arguments)
            except Exception as e:
                logger.error("tool_execution_error", tool=tool_name, error=str(e))
                return f"Error executing tool '{tool_name}': {str(e)}"
        return f"Tool '{tool_name}' not found."

tool_executor = ToolExecutor()

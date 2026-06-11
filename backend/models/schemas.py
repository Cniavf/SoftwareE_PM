from pydantic import BaseModel
from typing import Optional, List


class CodeRequest(BaseModel):
    code: str
    language: str = "python"
    algorithm_type: Optional[str] = None


class VisualizationStep(BaseModel):
    step: int
    line: int
    description: str
    variables: dict
    data_structure: dict
    highlight: Optional[list] = None


class VisualizationResponse(BaseModel):
    success: bool
    steps: list
    error: Optional[str] = None


class ChatRequest(BaseModel):
    message: str
    algorithm_name: str = ""
    current_step: Optional[dict] = None
    all_steps: Optional[List[dict]] = None


class ChatResponse(BaseModel):
    success: bool
    reply: str = ""
    error: Optional[str] = None

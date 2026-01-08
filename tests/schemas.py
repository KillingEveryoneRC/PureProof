from pydantic import BaseModel
from typing import List, Optional

class OptionCreate(BaseModel):
    text: str

class QuestionCreate(BaseModel):
    text: str
    type: str
    points: int = 1
    required: bool = False
    options: List[OptionCreate] = []

class TestCreate(BaseModel):
    owner_id: int
    title: str
    description: Optional[str] = ""
    tags: List[str] = []
    questions: List[QuestionCreate]

class LogEntry(BaseModel):
    event_type: str
    details: str
    question_id: Optional[int] = None

class AnswerSubmit(BaseModel):
    question_id: int
    answer_text: str
    time_spent: int
    logs: List[LogEntry] = []

class SubmissionCreate(BaseModel):
    test_id: int
    student_name: str
    answers: List[AnswerSubmit]
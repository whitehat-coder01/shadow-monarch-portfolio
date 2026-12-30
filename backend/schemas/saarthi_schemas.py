from typing import Any, Literal, Optional
from pydantic import BaseModel, Field


class ApiEnvelope(BaseModel):
    success: bool
    source: str = 'Saarthi360'
    last_synced: Optional[str] = None
    status: Literal[
        'ready',
        'syncing',
        'completed',
        'failed',
        'auth_required',
        'partial',
        'no_data',
    ] = 'ready'
    stale: bool = False
    data: Any = None
    message: str


class TestScoreIn(BaseModel):
    test_name: str = Field(..., min_length=1, max_length=200)
    subject: Optional[str] = None
    module_name: Optional[str] = None
    obtained_marks: Optional[float] = Field(default=None, ge=0)
    max_marks: Optional[float] = Field(default=None, ge=0)
    percentage: Optional[float] = Field(default=None, ge=0, le=100)
    test_date: Optional[str] = None


class ModuleProgressIn(BaseModel):
    module_name: str = Field(..., min_length=1, max_length=200)
    completion_status: Optional[str] = None
    completion_pct: Optional[float] = Field(default=None, ge=0, le=100)
    completed_topics: list[str] = Field(default_factory=list)
    pending_topics: list[str] = Field(default_factory=list)
    last_updated: Optional[str] = None


class AssignmentIn(BaseModel):
    assignment_name: str = Field(..., min_length=1, max_length=220)
    subject: Optional[str] = None
    submission_status: Optional[str] = None
    due_date: Optional[str] = None
    submitted_date: Optional[str] = None
    evaluation_status: Optional[str] = None
    marks: Optional[float] = Field(default=None, ge=0)
    max_marks: Optional[float] = Field(default=None, ge=0)


class CodingResultIn(BaseModel):
    test_name: str = Field(..., min_length=1, max_length=220)
    language: Optional[str] = None
    submission_status: Optional[str] = None
    score: Optional[float] = Field(default=None, ge=0)
    max_score: Optional[float] = Field(default=None, ge=0)
    total_problems: Optional[int] = Field(default=None, ge=0)
    solved_problems: Optional[int] = Field(default=None, ge=0)
    test_date: Optional[str] = None


class BadgeIn(BaseModel):
    badge_name: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    earned_date: Optional[str] = None
    category: Optional[str] = None


class PlacementItemIn(BaseModel):
    item_type: str = Field(default='readiness', max_length=80)
    title: str = Field(..., min_length=1, max_length=220)
    status: Optional[str] = None
    notes: Optional[str] = None
    recorded_date: Optional[str] = None


class ProfileIn(BaseModel):
    full_name: Optional[str] = None
    student_ref: Optional[str] = None
    program: Optional[str] = None
    batch: Optional[str] = None
    status: Optional[str] = None


class SaarthiJsonImportPayload(BaseModel):
    profile: Optional[ProfileIn] = None
    scores: list[TestScoreIn] = Field(default_factory=list)
    modules: list[ModuleProgressIn] = Field(default_factory=list)
    assignments: list[AssignmentIn] = Field(default_factory=list)
    coding: list[CodingResultIn] = Field(default_factory=list)
    badges: list[BadgeIn] = Field(default_factory=list)
    placement: list[PlacementItemIn] = Field(default_factory=list)

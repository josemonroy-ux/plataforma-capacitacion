from pydantic import BaseModel
from datetime import datetime
from typing import Optional


# ──────────────────────────────────────────────
# Authentication
# ──────────────────────────────────────────────
class UserLogin(BaseModel):
    email: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    user_id: int
    full_name: str


# ──────────────────────────────────────────────
# User
# ──────────────────────────────────────────────
class UserCreate(BaseModel):
    email: str
    full_name: str
    password: str
    role: str = "collaborator"


class UserResponse(BaseModel):
    id: int
    email: str
    full_name: str
    role: str
    created_at: datetime

    class Config:
        from_attributes = True


# ──────────────────────────────────────────────
# Course
# ──────────────────────────────────────────────
class CourseCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    url: Optional[str] = ""
    order: int = 0
    course_type: str = "curso"  # "curso" | "evaluacion"


class CourseUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    url: Optional[str] = None
    order: Optional[int] = None
    course_type: Optional[str] = None


class CourseResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    url: Optional[str]
    order: int
    course_type: str
    created_at: datetime

    class Config:
        from_attributes = True


# ──────────────────────────────────────────────
# Path Template
# ──────────────────────────────────────────────
class PathTemplateCreate(BaseModel):
    name: str
    description: Optional[str] = ""
    course_ids: list[int] = []


class PathTemplateCourseResponse(BaseModel):
    id: int
    course_id: int
    order: int
    course: CourseResponse

    class Config:
        from_attributes = True


class PathTemplateResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    created_at: datetime
    courses: list[PathTemplateCourseResponse] = []

    class Config:
        from_attributes = True


# ──────────────────────────────────────────────
# Assignment
# ──────────────────────────────────────────────
class AssignmentCreate(BaseModel):
    user_id: int
    path_template_id: int


class AssignmentResponse(BaseModel):
    id: int
    user_id: int
    path_template_id: int
    assigned_at: datetime

    class Config:
        from_attributes = True


# ──────────────────────────────────────────────
# Progress / Dashboard
# ──────────────────────────────────────────────
class ProgressUpdate(BaseModel):
    completed: bool


class CourseProgressItem(BaseModel):
    progress_id: int
    course_id: int
    title: str
    description: str
    url: str
    course_type: str
    completed: bool
    completed_at: Optional[datetime] = None


class PathProgressItem(BaseModel):
    path_id: int
    path_name: str
    path_description: str
    courses: list[CourseProgressItem]


class DashboardResponse(BaseModel):
    user: UserResponse
    progress_percentage: float
    total_courses: int
    completed_courses: int
    paths: list[PathProgressItem]


class ProgressUpdateResponse(BaseModel):
    progress_id: int
    completed: bool
    completed_at: Optional[datetime]
    progress_percentage: float
    total_courses: int
    completed_courses: int


class AdminProgressResponse(BaseModel):
    user_id: int
    full_name: str
    email: str
    total_courses: int
    completed_courses: int
    progress_percentage: float

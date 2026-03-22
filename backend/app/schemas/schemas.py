from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


# Auth schemas
class UserRegister(BaseModel):
    email: str
    password: str
    name: str


class UserLogin(BaseModel):
    email: str
    password: str


class UserResponse(BaseModel):
    id: int
    email: str
    name: str
    role: str
    created_at: Optional[str] = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# Child profile schemas
class ChildProfileCreate(BaseModel):
    name: str
    age: int
    avatar: str = "bear"
    grade_level: str = "pre-k"


class ChildProfileUpdate(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None
    avatar: Optional[str] = None
    grade_level: Optional[str] = None


class ChildProfileResponse(BaseModel):
    id: int
    parent_id: int
    name: str
    age: int
    avatar: str
    grade_level: str
    total_stars: int
    total_points: int
    current_level: int
    created_at: Optional[str] = None


# Lesson schemas
class LessonResponse(BaseModel):
    id: int
    subject_id: int
    title: str
    description: Optional[str] = None
    content: Optional[str] = None
    difficulty: str
    order_index: int
    points_reward: int
    stars_reward: int
    estimated_minutes: int
    lesson_type: str


class SubjectResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    icon: Optional[str] = None
    color: str
    order_index: int
    lesson_count: Optional[int] = 0


class QuestionResponse(BaseModel):
    id: int
    lesson_id: int
    question_text: str
    question_type: str
    options: Optional[str] = None
    correct_answer: str
    explanation: Optional[str] = None
    order_index: int


# Progress schemas
class SubmitAnswerRequest(BaseModel):
    child_id: int
    lesson_id: int
    answers: list[dict]


class LessonProgressResponse(BaseModel):
    id: int
    child_id: int
    lesson_id: int
    status: str
    score: int
    stars_earned: int
    points_earned: int
    attempts: int
    completed_at: Optional[str] = None
    started_at: Optional[str] = None


class DashboardStats(BaseModel):
    total_lessons: int
    completed_lessons: int
    total_stars: int
    total_points: int
    current_level: int
    current_streak: int
    subjects_progress: list[dict]


# Achievement schemas
class AchievementResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    icon: Optional[str] = None
    requirement_type: str
    requirement_value: int
    points_reward: int
    earned: bool = False
    earned_at: Optional[str] = None

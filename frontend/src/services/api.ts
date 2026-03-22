import type {
  AuthResponse,
  ChildProfile,
  Subject,
  Lesson,
  Question,
  DashboardStats,
  LessonProgress,
  Achievement,
  SubmitResult,
} from "../types";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

function getHeaders(auth = false): HeadersInit {
  const headers: HeadersInit = { "Content-Type": "application/json" };
  if (auth) {
    const token = localStorage.getItem("token");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }
  return headers;
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${url}`, options);
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(error.detail || "Request failed");
  }
  return response.json();
}

// Auth
export async function register(email: string, password: string, name: string): Promise<AuthResponse> {
  return request<AuthResponse>("/api/auth/register", {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ email, password, name }),
  });
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>("/api/auth/login", {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ email, password }),
  });
}

export async function getMe(): Promise<AuthResponse["user"]> {
  return request("/api/auth/me", { headers: getHeaders(true) });
}

// Children
export async function getChildren(): Promise<ChildProfile[]> {
  return request("/api/children/", { headers: getHeaders(true) });
}

export async function createChild(data: { name: string; age: number; avatar: string; grade_level: string }): Promise<ChildProfile> {
  return request("/api/children/", {
    method: "POST",
    headers: getHeaders(true),
    body: JSON.stringify(data),
  });
}

export async function getChild(childId: number): Promise<ChildProfile> {
  return request(`/api/children/${childId}`, { headers: getHeaders(true) });
}

// Lessons
export async function getSubjects(): Promise<Subject[]> {
  return request("/api/lessons/subjects", { headers: getHeaders() });
}

export async function getLessonsBySubject(subjectId: number): Promise<Lesson[]> {
  return request(`/api/lessons/subjects/${subjectId}/lessons`, { headers: getHeaders() });
}

export async function getLesson(lessonId: number): Promise<Lesson> {
  return request(`/api/lessons/${lessonId}`, { headers: getHeaders() });
}

export async function getLessonQuestions(lessonId: number): Promise<Question[]> {
  return request(`/api/lessons/${lessonId}/questions`, { headers: getHeaders() });
}

// Progress
export async function getDashboard(childId: number): Promise<DashboardStats> {
  return request(`/api/progress/dashboard/${childId}`, { headers: getHeaders(true) });
}

export async function getChildProgress(childId: number): Promise<LessonProgress[]> {
  return request(`/api/progress/child/${childId}`, { headers: getHeaders(true) });
}

export async function submitLesson(childId: number, lessonId: number, answers: { question_id: number; answer: string }[]): Promise<SubmitResult> {
  return request("/api/progress/submit", {
    method: "POST",
    headers: getHeaders(true),
    body: JSON.stringify({ child_id: childId, lesson_id: lessonId, answers }),
  });
}

// Achievements
export async function getAchievements(childId: number): Promise<Achievement[]> {
  return request(`/api/progress/achievements/${childId}`, { headers: getHeaders(true) });
}

export interface User {
  id: number;
  email: string;
  name: string;
  role: string;
  created_at?: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface ChildProfile {
  id: number;
  parent_id: number;
  name: string;
  age: number;
  avatar: string;
  grade_level: string;
  total_stars: number;
  total_points: number;
  current_level: number;
  created_at?: string;
}

export interface Subject {
  id: number;
  name: string;
  description?: string;
  icon?: string;
  color: string;
  order_index: number;
  lesson_count?: number;
}

export interface Lesson {
  id: number;
  subject_id: number;
  title: string;
  description?: string;
  content?: string;
  difficulty: string;
  order_index: number;
  points_reward: number;
  stars_reward: number;
  estimated_minutes: number;
  lesson_type: string;
}

export interface Question {
  id: number;
  lesson_id: number;
  question_text: string;
  question_type: string;
  options?: string;
  correct_answer: string;
  explanation?: string;
  order_index: number;
}

export interface LessonProgress {
  id: number;
  child_id: number;
  lesson_id: number;
  status: string;
  score: number;
  stars_earned: number;
  points_earned: number;
  attempts: number;
  completed_at?: string;
  started_at?: string;
}

export interface DashboardStats {
  total_lessons: number;
  completed_lessons: number;
  total_stars: number;
  total_points: number;
  current_level: number;
  current_streak: number;
  subjects_progress: SubjectProgress[];
}

export interface SubjectProgress {
  subject_id: number;
  name: string;
  icon: string;
  color: string;
  total_lessons: number;
  completed_lessons: number;
  progress_percent: number;
}

export interface Achievement {
  id: number;
  name: string;
  description?: string;
  icon?: string;
  requirement_type: string;
  requirement_value: number;
  points_reward: number;
  earned: boolean;
  earned_at?: string;
}

export interface SubmitResult {
  score: number;
  correct_answers: number;
  total_questions: number;
  stars_earned: number;
  points_earned: number;
  status: string;
}

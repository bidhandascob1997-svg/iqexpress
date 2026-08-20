/**
 * IQ Express — TypeScript Definitions
 */

export type UserRole = 'student' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  created_at: string;
}

export interface Chapter {
  id: string;
  name: string;
  description: string;
  status: 'published' | 'draft';
  question_count?: number;
  total_levels?: number;
  created_at: string;
}

export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export interface Option {
  id: string;
  question_id: string;
  option_label: 'A' | 'B' | 'C' | 'D';
  option_text: string;
  option_text_en?: string;
  option_image?: string;
  is_correct: boolean;
}

export interface Question {
  id: string;
  chapter_id: string;
  chapter_name?: string;
  level_number?: number;
  question_text: string;
  question_text_en?: string;
  question_image?: string;
  difficulty: DifficultyLevel;
  explanation?: string;
  explanation_en?: string;
  status: 'published' | 'draft';
  options: Option[];
  created_at: string;
}

export interface LevelInfo {
  level_number: number;
  question_count: number;
  difficulty: DifficultyLevel;
}

export interface QuizAnswerInput {
  question_id: string;
  selected_option_id: string;
}

export interface QuizAnswerResult {
  question_id: string;
  question_text: string;
  question_text_en?: string;
  question_image?: string;
  options: Option[];
  selected_option_id: string | null;
  correct_option_id: string;
  is_correct: boolean;
  explanation?: string;
  explanation_en?: string;
}

export interface QuizAttempt {
  id: string;
  user_id: string;
  user_name?: string;
  chapter_id: string;
  chapter_name?: string;
  level_number?: number;
  total_questions: number;
  correct_answers: number;
  incorrect_answers: number;
  unanswered: number;
  accuracy: number;
  time_taken: number; // in seconds;
  rank?: number;
  started_at: string;
  completed_at: string;
  answers?: QuizAnswerResult[];
}

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  user_name: string;
  chapter_name?: string;
  correct_answers: number;
  total_questions: number;
  accuracy: number;
  time_taken: number;
  completed_at: string;
}

export interface Formula {
  id: string;
  title: string;
  chapter_id?: string;
  chapter_name?: string;
  category?: string;
  formula_text: string;
  explanation?: string;
  image_url?: string;
  status: 'published' | 'draft';
  created_at: string;
}

export interface AdminStats {
  total_students: number;
  total_chapters: number;
  total_questions: number;
  published_questions: number;
  draft_questions: number;
  total_formulas?: number;
  total_quizzes_attempted: number;
  avg_accuracy: number;
}

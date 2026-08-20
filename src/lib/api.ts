/**
 * IQ Express — Frontend API Client
 * Wraps backend endpoints with token management and local storage.
 */

import { User, Chapter, Question, QuizAttempt, LeaderboardEntry, AdminStats, Formula, LevelInfo } from '../types';

const TOKEN_KEY = 'iq_express_jwt_token';
const USER_KEY = 'iq_express_user_data';

export const authStorage = {
  getToken: (): string | null => localStorage.getItem(TOKEN_KEY),
  setToken: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  getUser: (): User | null => {
    const raw = localStorage.getItem(USER_KEY);
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  setUser: (user: User) => localStorage.setItem(USER_KEY, JSON.stringify(user)),
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
};

async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = authStorage.getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`/api${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'API request failed');
  }

  return data as T;
}

export const api = {
  // Auth
  sendOtp: (phone: string) =>
    apiFetch<{ success: boolean; message: string; otp?: string; expires_in_seconds?: number }>('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    }),

  verifyOtp: (phone: string, otp: string) =>
    apiFetch<{ success: boolean; message: string }>('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phone, otp }),
    }),

  register: async (payload: any) => {
    const res = await apiFetch<{ token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    authStorage.setToken(res.token);
    authStorage.setUser(res.user);
    return res;
  },

  login: async (payload: any) => {
    const res = await apiFetch<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    authStorage.setToken(res.token);
    authStorage.setUser(res.user);
    return res;
  },

  getProfile: () => apiFetch<User>('/auth/me'),

  // Chapters
  getChapters: () => apiFetch<Chapter[]>('/chapters'),
  getChapterLevels: (chapterId: string) => apiFetch<LevelInfo[]>(`/chapters/${chapterId}/levels`),
  saveChapter: (chapter: Partial<Chapter>) => apiFetch<Chapter>('/chapters', { method: 'POST', body: JSON.stringify(chapter) }),
  deleteChapter: (id: string) => apiFetch<{ success: boolean }>(`/chapters/${id}`, { method: 'DELETE' }),

  // Questions
  getQuestions: () => apiFetch<Question[]>('/questions'),
  getQuestionsByChapter: (chapterId: string, levelNumber?: number) =>
    apiFetch<Question[]>(`/questions?chapter_id=${chapterId}${levelNumber ? `&level_number=${levelNumber}` : ''}`),
  getAllQuestionsAdmin: () => apiFetch<Question[]>('/questions'),
  saveQuestion: (question: Partial<Question>) => apiFetch<Question>('/questions', { method: 'POST', body: JSON.stringify(question) }),
  deleteQuestion: (id: string) => apiFetch<{ success: boolean }>(`/questions/${id}`, { method: 'DELETE' }),

  // Formulas
  getFormulas: () => apiFetch<Formula[]>('/formulas'),
  saveFormula: (formula: Partial<Formula>) => apiFetch<Formula>('/formulas', { method: 'POST', body: JSON.stringify(formula) }),
  deleteFormula: (id: string) => apiFetch<{ success: boolean }>(`/formulas/${id}`, { method: 'DELETE' }),

  // Image Upload
  uploadImage: (imageBase64: string) => apiFetch<{ url: string }>('/upload', { method: 'POST', body: JSON.stringify({ imageBase64 }) }),

  // Quiz
  startQuiz: (chapterId: string, levelNumber?: number) =>
    apiFetch<{ chapter: Chapter; level_number: number; questions: Question[]; total: number }>(
      `/quiz/start/${chapterId}${levelNumber ? `?level=${levelNumber}` : ''}`
    ),
  submitQuiz: (payload: { chapter_id: string; level_number?: number; answers: { question_id: string; selected_option_id: string }[]; time_taken: number }) =>
    apiFetch<{ attempt: QuizAttempt }>('/quiz/submit', { method: 'POST', body: JSON.stringify(payload) }),
  getMyAttempts: () => apiFetch<QuizAttempt[]>('/attempts/my'),
  getAttemptDetails: (id: string) => apiFetch<QuizAttempt>(`/attempts/${id}`),

  // Leaderboard
  getLeaderboard: (chapterId?: string) => apiFetch<LeaderboardEntry[]>(`/leaderboard${chapterId ? `?chapter_id=${chapterId}` : ''}`),

  // Admin
  getAdminStats: () => apiFetch<AdminStats>('/admin/stats'),
  getStudents: () => apiFetch<User[]>('/admin/students'),
  getStudentQuizAttemptsAdmin: () => apiFetch<(QuizAttempt & { user_email?: string })[]>('/admin/quiz-attempts'),
};

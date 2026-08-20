/**
 * IQ Express — Server Express API Router
 * Handles Authentication, Chapter CRUD, Question CRUD, Image Uploads, Quiz Execution, Results & Leaderboard.
 */

import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from './db.js';
import { User, UserRole, Chapter, Question, Option, QuizAttempt, Formula } from '../src/types.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'iq-express-bengali-math-secret-2026';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: UserRole;
    name: string;
  };
}

// Authentication Middlewares
export function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Authentication token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied: Administrator privileges required' });
  }
  next();
}

// -------------------------------------------------------------
// AUTH ROUTES
// -------------------------------------------------------------

// Admin Email Whitelist
const ADMIN_EMAILS = ['bidhandascob1997@gmail.com', 'admin@iqexpress.com'];

// In-Memory OTP Store: phone -> { phone, otp, expires_at }
interface OTPRecord {
  phone: string;
  otp: string;
  expires_at: number;
}
const otpStore = new Map<string, OTPRecord>();

// 1. Send OTP to Student Mobile Phone
router.post('/auth/send-otp', (req: Request, res: Response) => {
  try {
    const { phone } = req.body;
    if (!phone) {
      return res.status(400).json({ error: 'Phone number is required' });
    }

    const cleanPhone = phone.toString().trim();
    if (cleanPhone.length < 6) {
      return res.status(400).json({ error: 'Please enter a valid mobile number' });
    }

    // Check if phone already registered
    const existing = db.findUserByPhone(cleanPhone);
    if (existing) {
      return res.status(400).json({ error: 'This phone number is already registered. Please login instead.' });
    }

    // Generate secure 6-digit OTP
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires_at = Date.now() + 10 * 60 * 1000; // 10 minutes validity

    otpStore.set(cleanPhone, {
      phone: cleanPhone,
      otp: generatedOtp,
      expires_at,
    });

    console.log(`[IQ Express SMS Gateway] OTP for ${cleanPhone}: ${generatedOtp}`);

    return res.json({
      success: true,
      message: `OTP has been sent to ${cleanPhone}`,
      otp: generatedOtp,
      expires_in_seconds: 600,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to send OTP' });
  }
});

// 2. Verify OTP
router.post('/auth/verify-otp', (req: Request, res: Response) => {
  try {
    const { phone, otp } = req.body;
    if (!phone || !otp) {
      return res.status(400).json({ error: 'Phone number and OTP code are required' });
    }

    const cleanPhone = phone.toString().trim();
    const cleanOtp = otp.toString().trim();

    const record = otpStore.get(cleanPhone);
    if (!record) {
      return res.status(400).json({ error: 'No OTP request found for this phone number. Please request a new OTP.' });
    }

    if (Date.now() > record.expires_at) {
      otpStore.delete(cleanPhone);
      return res.status(400).json({ error: 'OTP has expired. Please request a new one.' });
    }

    if (record.otp !== cleanOtp) {
      return res.status(400).json({ error: 'Invalid OTP code. Please enter the correct 6-digit code.' });
    }

    return res.json({
      success: true,
      message: 'Phone number verified successfully'
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Verification failed' });
  }
});

// 3. Student Register (Admin accounts cannot be registered publicly)
router.post('/auth/register', (req: Request, res: Response) => {
  try {
    const { name, email, phone, password, otp } = req.body;

    // Phone number, Name, and Password are mandatory. Email is optional.
    if (!name || !phone || !password) {
      return res.status(400).json({ error: 'Name, Phone Number, and Password are required' });
    }

    const trimmedPhone = phone.toString().trim();
    if (trimmedPhone.length < 6) {
      return res.status(400).json({ error: 'Please enter a valid Phone Number' });
    }

    const existingUserByPhone = db.findUserByPhone(trimmedPhone);
    if (existingUserByPhone) {
      return res.status(400).json({ error: 'This phone number is already registered. Please login instead.' });
    }

    // Verify OTP
    const cleanOtp = (otp || '').toString().trim();
    if (!cleanOtp) {
      return res.status(400).json({ error: 'Verification OTP code is required.' });
    }

    const otpRecord = otpStore.get(trimmedPhone);
    if (!otpRecord) {
      return res.status(400).json({ error: 'OTP verification session expired. Please request a new OTP.' });
    }
    if (Date.now() > otpRecord.expires_at) {
      otpStore.delete(trimmedPhone);
      return res.status(400).json({ error: 'OTP has expired. Please request a new OTP.' });
    }
    if (otpRecord.otp !== cleanOtp) {
      return res.status(400).json({ error: 'Incorrect OTP code. Please check and try again.' });
    }

    // OTP verified successfully - clear from store
    otpStore.delete(trimmedPhone);

    let normalizedEmail = '';
    if (email && email.toString().trim()) {
      normalizedEmail = email.toString().toLowerCase().trim();

      if (ADMIN_EMAILS.includes(normalizedEmail)) {
        return res.status(400).json({ error: 'This email is reserved for Admin login.' });
      }

      const existingUserByEmail = db.findUserByEmail(normalizedEmail);
      if (existingUserByEmail) {
        return res.status(400).json({ error: 'This email address is already in use.' });
      }
    }

    const salt = bcrypt.genSaltSync(10);
    const password_hash = bcrypt.hashSync(password, salt);

    const newUser = {
      id: `u-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: name.trim(),
      email: normalizedEmail,
      phone: trimmedPhone,
      role: 'student' as UserRole,
      password_hash,
      created_at: new Date().toISOString(),
    };

    db.createUser(newUser);

    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, phone: newUser.phone, role: newUser.role, name: newUser.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      message: 'Registration successful',
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
        created_at: newUser.created_at,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Server error during registration' });
  }
});

// Student / Admin Login
router.post('/auth/login', (req: Request, res: Response) => {
  try {
    const { email, phone, identifier, password } = req.body;
    const loginIdentifier = (identifier || email || phone || '').toString().trim();

    if (!loginIdentifier || !password) {
      return res.status(400).json({ error: 'Phone/Email and Password are required' });
    }

    const user = db.findUserByIdentifier(loginIdentifier);
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials. User not found.' });
    }

    const isMatch = bcrypt.compareSync(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials. Please check your password.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, phone: user.phone, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        created_at: user.created_at,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Server error during login' });
  }
});

// Get Current User Profile
router.get('/auth/me', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const user = db.findUserById(req.user!.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const { password_hash, ...profile } = user;
  return res.json(profile);
});

// -------------------------------------------------------------
// CHAPTER ROUTES
// -------------------------------------------------------------

// Get Chapters (Public lists published, Admin sees all including drafts)
router.get('/chapters', (req: Request, res: Response) => {
  const authHeader = req.headers['authorization'];
  let isAdmin = false;

  if (authHeader) {
    try {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      if (decoded?.role === 'admin') isAdmin = true;
    } catch (e) {
      // Non-blocking
    }
  }

  const chapters = db.getChapters(isAdmin);
  return res.json(chapters);
});

// Get Chapter Levels Breakdown
router.get('/chapters/:chapterId/levels', (req: Request, res: Response) => {
  const { chapterId } = req.params;
  const levels = db.getChapterLevels(chapterId);
  return res.json(levels);
});

// Admin Create / Update Chapter
router.post('/chapters', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const { id, name, description, status } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Chapter name is required' });
  }

  const chapterId = id || `ch-${Date.now()}`;
  const newChapter: Chapter = {
    id: chapterId,
    name,
    description: description || '',
    status: status === 'draft' ? 'draft' : 'published',
    created_at: new Date().toISOString(),
  };

  const saved = db.saveChapter(newChapter);
  return res.json(saved);
});

// Admin Delete Chapter
router.delete('/chapters/:id', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  db.deleteChapter(id);
  return res.json({ success: true, message: 'Chapter deleted' });
});

// -------------------------------------------------------------
// QUESTION ROUTES
// -------------------------------------------------------------

// Get Questions by Chapter
router.get('/questions', (req: Request, res: Response) => {
  const { chapter_id, level_number } = req.query;
  const authHeader = req.headers['authorization'];
  let isAdmin = false;

  if (authHeader) {
    try {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      if (decoded?.role === 'admin') isAdmin = true;
    } catch (e) {
      // Non-blocking
    }
  }

  const levelNum = level_number ? Number(level_number) : null;

  if (chapter_id) {
    const questions = db.getQuestionsByChapter(chapter_id as string, levelNum, isAdmin);
    return res.json(questions);
  } else if (isAdmin) {
    const allQuestions = db.getAllQuestions(true);
    return res.json(allQuestions);
  } else {
    return res.status(400).json({ error: 'Chapter ID query param required for students' });
  }
});

// Get Single Question
router.get('/questions/:id', (req: Request, res: Response) => {
  const question = db.getQuestionById(req.params.id);
  if (!question) {
    return res.status(404).json({ error: 'Question not found' });
  }
  return res.json(question);
});

// Admin Save / Update Question
router.post('/questions', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id, chapter_id, level_number, question_text, question_image, difficulty, explanation, status, options } = req.body;

    if (!chapter_id || !question_text) {
      return res.status(400).json({ error: 'Chapter and question text are required' });
    }

    if (!options || !Array.isArray(options) || options.length < 2) {
      return res.status(400).json({ error: 'At least two multiple choice options are required' });
    }

    const hasCorrect = options.some((o: Option) => o.is_correct);
    if (!hasCorrect) {
      return res.status(400).json({ error: 'Please mark at least one option as the correct answer' });
    }

    const qId = id || `q-${Date.now()}`;

    const formattedOptions: Option[] = options.map((opt: any, index: number) => {
      const label = opt.option_label || (['A', 'B', 'C', 'D'][index] as 'A' | 'B' | 'C' | 'D');
      return {
        id: opt.id || `opt-${qId}-${label.toLowerCase()}`,
        question_id: qId,
        option_label: label,
        option_text: opt.option_text || '',
        option_image: opt.option_image || '',
        is_correct: !!opt.is_correct,
      };
    });

    const questionObj: Question = {
      id: qId,
      chapter_id,
      level_number: Number(level_number) || 1,
      question_text,
      question_image: question_image || '',
      difficulty: difficulty || 'easy',
      explanation: explanation || '',
      status: status === 'draft' ? 'draft' : 'published',
      options: formattedOptions,
      created_at: new Date().toISOString(),
    };

    const saved = db.saveQuestion(questionObj);
    return res.json(saved);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to save question' });
  }
});

// Admin Delete Question
router.delete('/questions/:id', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  db.deleteQuestion(req.params.id);
  return res.json({ success: true, message: 'Question deleted' });
});

// -------------------------------------------------------------
// FORMULA ROUTES
// -------------------------------------------------------------

// Get Formulas (Public lists published, Admin sees all including drafts)
router.get('/formulas', (req: Request, res: Response) => {
  const authHeader = req.headers['authorization'];
  let isAdmin = false;

  if (authHeader) {
    try {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      if (decoded?.role === 'admin') isAdmin = true;
    } catch (e) {
      // Non-blocking
    }
  }

  const formulas = db.getFormulas(isAdmin);
  return res.json(formulas);
});

// Get Single Formula
router.get('/formulas/:id', (req: Request, res: Response) => {
  const formula = db.getFormulaById(req.params.id);
  if (!formula) {
    return res.status(404).json({ error: 'Formula not found' });
  }
  return res.json(formula);
});

// Admin Save / Update Formula
router.post('/formulas', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id, title, chapter_id, category, formula_text, explanation, image_url, status } = req.body;

    if (!title || !formula_text) {
      return res.status(400).json({ error: 'Formula title and formula expression text are required' });
    }

    const fId = id || `fm-${Date.now()}`;
    const chapter = chapter_id ? db.getChapterById(chapter_id) : undefined;

    const formulaObj: Formula = {
      id: fId,
      title,
      chapter_id: chapter_id || '',
      chapter_name: chapter?.name || category || 'General Math',
      category: category || chapter?.name || 'সাধারণ গণিত',
      formula_text,
      explanation: explanation || '',
      image_url: image_url || '',
      status: status === 'draft' ? 'draft' : 'published',
      created_at: new Date().toISOString(),
    };

    const saved = db.saveFormula(formulaObj);
    return res.json(saved);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to save formula' });
  }
});

// Admin Delete Formula
router.delete('/formulas/:id', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  db.deleteFormula(req.params.id);
  return res.json({ success: true, message: 'Formula deleted' });
});

// -------------------------------------------------------------
// IMAGE UPLOAD ROUTE
// -------------------------------------------------------------
router.post('/upload', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { imageBase64 } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: 'No image payload provided' });
    }

    // In-memory / data URL handler: return formatted Data URL or local saved path
    return res.json({
      url: imageBase64,
      message: 'Image uploaded successfully',
    });
  } catch (e: any) {
    return res.status(500).json({ error: 'Image upload failed' });
  }
});

// -------------------------------------------------------------
// QUIZ EXECUTION & SUBMISSION
// -------------------------------------------------------------

// Start Quiz for a Chapter and Level
router.get('/quiz/start/:chapterId', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const { chapterId } = req.params;
  const levelNum = req.query.level ? Number(req.query.level) : null;
  const chapter = db.getChapterById(chapterId);

  if (!chapter) {
    return res.status(404).json({ error: 'Chapter not found' });
  }

  let rawQuestions = db.getQuestionsByChapter(chapterId, levelNum, false); // Published only

  if (rawQuestions.length === 0 && levelNum) {
    // Fallback if specific level has no questions
    rawQuestions = db.getQuestionsByChapter(chapterId, null, false);
  }

  if (rawQuestions.length === 0) {
    return res.status(400).json({ error: 'এই অধ্যায় বা লেভেলে কোনো প্রশ্ন নেই।' });
  }

  // Hide `is_correct` field from option objects during quiz execution!
  const questionsForQuiz = rawQuestions.map(q => {
    return {
      ...q,
      options: q.options.map(({ is_correct, ...opt }) => opt)
    };
  });

  return res.json({
    chapter,
    level_number: levelNum || 1,
    questions: questionsForQuiz,
    total: questionsForQuiz.length
  });
});

// Submit Quiz
router.post('/quiz/submit', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { chapter_id, level_number, answers, time_taken } = req.body;
    const userId = req.user!.id;
    const userName = req.user!.name;

    if (!chapter_id || !Array.isArray(answers)) {
      return res.status(400).json({ error: 'Invalid quiz payload' });
    }

    const levelNum = level_number ? Number(level_number) : null;
    const chapter = db.getChapterById(chapter_id);
    let questions = db.getQuestionsByChapter(chapter_id, levelNum, false);

    if (questions.length === 0) {
      questions = db.getQuestionsByChapter(chapter_id, null, false);
    }

    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;

    const answerRecords: { question_id: string; selected_option_id: string; is_correct: boolean }[] = [];

    for (const q of questions) {
      const userAns = answers.find((a: any) => a.question_id === q.id);
      const selectedOptId = userAns ? userAns.selected_option_id : '';

      if (!selectedOptId) {
        unansweredCount++;
        answerRecords.push({
          question_id: q.id,
          selected_option_id: '',
          is_correct: false,
        });
      } else {
        const correctOpt = q.options.find(o => o.is_correct);
        const isCorrect = correctOpt ? correctOpt.id === selectedOptId : false;

        if (isCorrect) {
          correctCount++;
        } else {
          incorrectCount++;
        }

        answerRecords.push({
          question_id: q.id,
          selected_option_id: selectedOptId,
          is_correct: isCorrect,
        });
      }
    }

    const totalQuestions = questions.length;
    const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const finalTime = Math.max(1, Number(time_taken) || 0);

    const attemptId = `att-${Date.now()}`;
    const newAttempt: QuizAttempt = {
      id: attemptId,
      user_id: userId,
      user_name: userName,
      chapter_id,
      chapter_name: chapter?.name || 'Mathematics Chapter',
      level_number: levelNum || 1,
      total_questions: totalQuestions,
      correct_answers: correctCount,
      incorrect_answers: incorrectCount,
      unanswered: unansweredCount,
      accuracy,
      time_taken: finalTime,
      started_at: new Date(Date.now() - finalTime * 1000).toISOString(),
      completed_at: new Date().toISOString(),
    };

    db.saveQuizAttempt(newAttempt, answerRecords);

    // Calculate user's global leaderboard rank
    const userRank = db.getUserRankInLeaderboard(attemptId);

    const attemptDetails = db.getAttemptDetails(attemptId);

    return res.json({
      attempt: { ...attemptDetails, rank: userRank }
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to process quiz submission' });
  }
});

// Get My Quiz History
router.get('/attempts/my', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const attempts = db.getUserAttempts(req.user!.id);
  return res.json(attempts);
});

// Get Attempt Details
router.get('/attempts/:id', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const details = db.getAttemptDetails(req.params.id);
  if (!details) {
    return res.status(404).json({ error: 'Quiz attempt not found' });
  }
  return res.json(details);
});

// -------------------------------------------------------------
// LEADERBOARD ROUTE
// -------------------------------------------------------------
router.get('/leaderboard', (req: Request, res: Response) => {
  const { chapter_id } = req.query;
  const leaderboard = db.getLeaderboard(chapter_id as string | undefined);
  return res.json(leaderboard);
});

// -------------------------------------------------------------
// ADMIN METRICS & USER MANAGEMENT
// -------------------------------------------------------------
router.get('/admin/stats', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const stats = db.getAdminStats();
  return res.json(stats);
});

router.get('/admin/students', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const students = db.getAllStudents();
  return res.json(students);
});

router.get('/admin/quiz-attempts', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const attempts = db.getAllQuizAttemptsAdmin();
  return res.json(attempts);
});

export default router;

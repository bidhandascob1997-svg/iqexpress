/**
 * IQ Express — Server File Database Engine
 * Structured JSON persistence with relational tables, foreign keys, and pre-seeded Bengali Math questions with LaTeX.
 */

import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { User, Chapter, Question, Option, QuizAttempt, QuizAnswerResult, LeaderboardEntry, AdminStats, Formula, DifficultyLevel, LevelInfo } from '../src/types.js';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

interface Schema {
  users: User & { password_hash: string };
  chapters: Chapter;
  questions: Omit<Question, 'options' | 'chapter_name'>;
  options: Option;
  formulas: Formula;
  quiz_attempts: QuizAttempt;
  quiz_answers: {
    id: string;
    attempt_id: string;
    question_id: string;
    selected_option_id: string;
    is_correct: boolean;
  };
}

interface DBData {
  users: Schema['users'][];
  chapters: Schema['chapters'][];
  questions: Schema['questions'][];
  options: Schema['options'][];
  formulas: Schema['formulas'][];
  quiz_attempts: Schema['quiz_attempts'][];
  quiz_answers: Schema['quiz_answers'][];
}

// Initial seed data generator
function getInitialData(): DBData {
  const salt = bcrypt.genSaltSync(10);
  const adminOwnerPasswordHash = bcrypt.hashSync('131997', salt);
  const adminPasswordHash = bcrypt.hashSync('131997', salt);
  const studentPasswordHash = bcrypt.hashSync('student123', salt);

  const adminUser: Schema['users'] = {
    id: 'u-admin-1',
    name: 'IQ Express Admin (এডমিন)',
    email: 'admin@iqexpress.com',
    phone: '9876543210',
    role: 'admin',
    password_hash: adminPasswordHash,
    created_at: new Date().toISOString(),
  };

  const ownerAdminUser: Schema['users'] = {
    id: 'u-admin-owner',
    name: 'Bidhan Das (Owner Admin)',
    email: 'bidhandascob1997@gmail.com',
    phone: '9876543210',
    role: 'admin',
    password_hash: adminOwnerPasswordHash,
    created_at: new Date().toISOString(),
  };

  const studentUser: Schema['users'] = {
    id: 'u-student-1',
    name: 'Rahul Das (রাহুল দাস)',
    email: 'student@iqexpress.com',
    phone: '9830012345',
    role: 'student',
    password_hash: studentPasswordHash,
    created_at: new Date().toISOString(),
  };

  const studentUser2: Schema['users'] = {
    id: 'u-student-2',
    name: 'Priya Banerjee (প্রিয়া ব্যানার্জী)',
    email: 'priya@iqexpress.com',
    phone: '9830054321',
    role: 'student',
    password_hash: studentPasswordHash,
    created_at: new Date().toISOString(),
  };

  const chapters: Chapter[] = [
    { id: 'ch-1', name: 'Number System (সংখ্যা তত্ত্ব)', description: 'মৌলিক সংখ্যা, বিভাজ্যতা, ল.সা.গু ও গ.সা.গু সংক্রান্ত সমস্যা', status: 'published', created_at: new Date().toISOString() },
    { id: 'ch-2', name: 'Simplification (সরলীকরণ)', description: 'BODMAS নিয়ম, ভগ্নাংশ ও করণী সহজ উপায়ে সমাধান', status: 'published', created_at: new Date().toISOString() },
    { id: 'ch-3', name: 'Percentage (শতকরা)', description: 'শতকরার বেসিক ধারণাও পরীক্ষা কেন্দ্রিক সমস্যা', status: 'published', created_at: new Date().toISOString() },
    { id: 'ch-4', name: 'Profit and Loss (লাভ ও ক্ষতি)', description: 'ক্রয়মূল্য, বিক্রয়মূল্য ও ছাড় এর অংকসমূহ', status: 'published', created_at: new Date().toISOString() },
    { id: 'ch-5', name: 'Ratio and Proportion (অনুপাত ও সমানুপাত)', description: 'অনুপাত সমীকরণ ও মিশ্রণ বিষয়ক শর্টকাট কৌশল', status: 'published', created_at: new Date().toISOString() },
    { id: 'ch-6', name: 'Time and Work (সময় ও কার্য)', description: 'জন-দিন এবং নল ও চৌবাচ্চার কার্যক্ষমতার সমস্যা', status: 'published', created_at: new Date().toISOString() },
    { id: 'ch-7', name: 'Algebra (বীজগণিত)', description: 'দ্বিঘাত সমীকরণ, বীজগণিতীয় মান নির্ণয় ও উৎপাদক বিশ্লেষণ', status: 'published', created_at: new Date().toISOString() },
    { id: 'ch-8', name: 'Geometry & Mensuration (জ্যামিতি ও পরিমিতি)', description: 'ত্রিভুজ, বৃত্ত, ক্ষেত্রফল ও ঘনফল সংক্রান্ত ফর্মুলা', status: 'published', created_at: new Date().toISOString() },
  ];

  const questions: Schema['questions'][] = [];
  const options: Option[] = [];

  // Question 1 (Percentage)
  const q1Id = 'q-1';
  questions.push({
    id: q1Id,
    chapter_id: 'ch-3',
    question_text: 'যদি একটি সংখ্যার 25% = 40 হয়, তবে সংখ্যাটি কত?',
    difficulty: 'easy',
    explanation: 'ধরি সংখ্যাটি $x$। শর্তানুসারে, $x \\times 25\\% = 40 \\implies x \\times \\frac{25}{100} = 40 \\implies x = 40 \\times 4 = 160$।',
    status: 'published',
    created_at: new Date().toISOString(),
  });
  options.push(
    { id: 'opt-1-a', question_id: q1Id, option_label: 'A', option_text: '120', is_correct: false },
    { id: 'opt-1-b', question_id: q1Id, option_label: 'B', option_text: '140', is_correct: false },
    { id: 'opt-1-c', question_id: q1Id, option_label: 'C', option_text: '160', is_correct: true },
    { id: 'opt-1-d', question_id: q1Id, option_label: 'D', option_text: '180', is_correct: false }
  );

  // Question 2 (Algebra - LaTeX equation)
  const q2Id = 'q-2';
  questions.push({
    id: q2Id,
    chapter_id: 'ch-7',
    question_text: 'যদি $(x + 5 = 12)$ হয়, তবে $x$-এর মান কত?',
    difficulty: 'easy',
    explanation: 'সমীকরণ সমাধান: $x + 5 = 12 \\implies x = 12 - 5 \\implies x = 7$।',
    status: 'published',
    created_at: new Date().toISOString(),
  });
  options.push(
    { id: 'opt-2-a', question_id: q2Id, option_label: 'A', option_text: '5', is_correct: false },
    { id: 'opt-2-b', question_id: q2Id, option_label: 'B', option_text: '6', is_correct: false },
    { id: 'opt-2-c', question_id: q2Id, option_label: 'C', option_text: '7', is_correct: true },
    { id: 'opt-2-d', question_id: q2Id, option_label: 'D', option_text: '8', is_correct: false }
  );

  // Question 3 (Simplification Fraction Addition LaTeX)
  const q3Id = 'q-3';
  questions.push({
    id: q3Id,
    chapter_id: 'ch-2',
    question_text: 'মান নির্ণয় করুন: $\\frac{3}{4} + \\frac{5}{8}$',
    difficulty: 'medium',
    explanation: 'লসাগু = 8। $\\frac{3 \\times 2 + 5}{8} = \\frac{6 + 5}{8} = \\frac{11}{8} = 1\\frac{3}{8}$।',
    status: 'published',
    created_at: new Date().toISOString(),
  });
  options.push(
    { id: 'opt-3-a', question_id: q3Id, option_label: 'A', option_text: '$\\frac{8}{12}$', is_correct: false },
    { id: 'opt-3-b', question_id: q3Id, option_label: 'B', option_text: '$\\frac{11}{8}$', is_correct: true },
    { id: 'opt-3-c', question_id: q3Id, option_label: 'C', option_text: '$\\frac{15}{32}$', is_correct: false },
    { id: 'opt-3-d', question_id: q3Id, option_label: 'D', option_text: '$\\frac{7}{8}$', is_correct: false }
  );

  // Question 4 (Number System - Root)
  const q4Id = 'q-4';
  questions.push({
    id: q4Id,
    chapter_id: 'ch-1',
    question_text: 'যদি $\\sqrt{x} = 12$ হয়, তবে $x^2$-এর মান কত?',
    difficulty: 'medium',
    explanation: '$\\sqrt{x} = 12 \\implies x = 12^2 = 144$। অতএব $x^2 = 144^2 = 20736$।',
    status: 'published',
    created_at: new Date().toISOString(),
  });
  options.push(
    { id: 'opt-4-a', question_id: q4Id, option_label: 'A', option_text: '144', is_correct: false },
    { id: 'opt-4-b', question_id: q4Id, option_label: 'B', option_text: '1728', is_correct: false },
    { id: 'opt-4-c', question_id: q4Id, option_label: 'C', option_text: '20736', is_correct: true },
    { id: 'opt-4-d', question_id: q4Id, option_label: 'D', option_text: '288', is_correct: false }
  );

  // Question 5 (Profit and Loss)
  const q5Id = 'q-5';
  questions.push({
    id: q5Id,
    chapter_id: 'ch-4',
    question_text: 'একটি ঘড়ি 500 টাকায় কিনে 600 টাকায় বিক্রি করলে শতকরা লাভের হার কত?',
    difficulty: 'easy',
    explanation: 'মোট লাভ = $600 - 500 = 100$ টাকা। লাভের শতকরা হার = $\\frac{100}{500} \\times 100\\% = 20\\%$।',
    status: 'published',
    created_at: new Date().toISOString(),
  });
  options.push(
    { id: 'opt-5-a', question_id: q5Id, option_label: 'A', option_text: '15%', is_correct: false },
    { id: 'opt-5-b', question_id: q5Id, option_label: 'B', option_text: '20%', is_correct: true },
    { id: 'opt-5-c', question_id: q5Id, option_label: 'C', option_text: '25%', is_correct: false },
    { id: 'opt-5-d', question_id: q5Id, option_label: 'D', option_text: '30%', is_correct: false }
  );

  // Question 6 (Ratio and Proportion)
  const q6Id = 'q-6';
  questions.push({
    id: q6Id,
    chapter_id: 'ch-5',
    question_text: 'যদি $A : B = 2 : 3$ এবং $B : C = 4 : 5$ হয়, তবে $A : B : C$ অনুপাতটি কত?',
    difficulty: 'medium',
    explanation: '$A:B = 8:12$ এবং $B:C = 12:15$। অতএব $A:B:C = 8:12:15$।',
    status: 'published',
    created_at: new Date().toISOString(),
  });
  options.push(
    { id: 'opt-6-a', question_id: q6Id, option_label: 'A', option_text: '$8 : 12 : 15$', is_correct: true },
    { id: 'opt-6-b', question_id: q6Id, option_label: 'B', option_text: '$2 : 4 : 5$', is_correct: false },
    { id: 'opt-6-c', question_id: q6Id, option_label: 'C', option_text: '$6 : 9 : 10$', is_correct: false },
    { id: 'opt-6-d', question_id: q6Id, option_label: 'D', option_text: '$8 : 10 : 12$', is_correct: false }
  );

  // Question 7 (Time and Work)
  const q7Id = 'q-7';
  questions.push({
    id: q7Id,
    chapter_id: 'ch-6',
    question_text: 'A একটি কাজ 10 দিনে এবং B একা সেই কাজ 15 দিনে করতে পারে। একত্রে কাজ করলে কতদিনে কাজটি শেষ হবে?',
    difficulty: 'medium',
    explanation: 'একত্রে 1 দিনে কার্য = $\\frac{1}{10} + \\frac{1}{15} = \\frac{3+2}{30} = \\frac{5}{30} = \\frac{1}{6}$। সুতরাং মোট সময় = 6 দিন।',
    status: 'published',
    created_at: new Date().toISOString(),
  });
  options.push(
    { id: 'opt-7-a', question_id: q7Id, option_label: 'A', option_text: '5 দিন', is_correct: false },
    { id: 'opt-7-b', question_id: q7Id, option_label: 'B', option_text: '6 দিন', is_correct: true },
    { id: 'opt-7-c', question_id: q7Id, option_label: 'C', option_text: '7.5 দিন', is_correct: false },
    { id: 'opt-7-d', question_id: q7Id, option_label: 'D', option_text: '8 দিন', is_correct: false }
  );

  // Question 8 (Geometry - Right angled triangle theorem)
  const q8Id = 'q-8';
  questions.push({
    id: q8Id,
    chapter_id: 'ch-8',
    question_text: 'একটি সমকোণী ত্রিভুজের লম্ব = 6 cm এবং ভূমি = 8 cm হলে অতিভুজের দৈর্ঘ্য কত cm?',
    difficulty: 'easy',
    explanation: 'পিথাগোরাসের উপপাদ্য অনুসারে: অতিভুজ = $\\sqrt{6^2 + 8^2} = \\sqrt{36 + 64} = \\sqrt{100} = 10$ cm।',
    status: 'published',
    created_at: new Date().toISOString(),
  });
  options.push(
    { id: 'opt-8-a', question_id: q8Id, option_label: 'A', option_text: '10 cm', is_correct: true },
    { id: 'opt-8-b', question_id: q8Id, option_label: 'B', option_text: '12 cm', is_correct: false },
    { id: 'opt-8-c', question_id: q8Id, option_label: 'C', option_text: '14 cm', is_correct: false },
    { id: 'opt-8-d', question_id: q8Id, option_label: 'D', option_text: '16 cm', is_correct: false }
  );

  // Seed sample quiz attempts
  const attempts: QuizAttempt[] = [
    {
      id: 'att-1',
      user_id: 'u-student-1',
      user_name: 'Rahul Das (রাহুল দাস)',
      chapter_id: 'ch-3',
      chapter_name: 'Percentage (শতকরা)',
      total_questions: 5,
      correct_answers: 5,
      incorrect_answers: 0,
      unanswered: 0,
      accuracy: 100,
      time_taken: 180,
      started_at: new Date(Date.now() - 3600000).toISOString(),
      completed_at: new Date(Date.now() - 3420000).toISOString(),
    },
    {
      id: 'att-2',
      user_id: 'u-student-2',
      user_name: 'Priya Banerjee (প্রিয়া ব্যানার্জী)',
      chapter_id: 'ch-3',
      chapter_name: 'Percentage (শতকরা)',
      total_questions: 5,
      correct_answers: 4,
      incorrect_answers: 1,
      unanswered: 0,
      accuracy: 80,
      time_taken: 210,
      started_at: new Date(Date.now() - 7200000).toISOString(),
      completed_at: new Date(Date.now() - 6990000).toISOString(),
    }
  ];

  const formulas: Formula[] = [
    {
      id: 'fm-1',
      title: 'শতকরার নির্ণয় ও পরিবর্তনের সূত্র',
      chapter_id: 'ch-3',
      chapter_name: 'Percentage (শতকরা)',
      category: 'শতকরা',
      formula_text: '$\\text{শতকরা (\%)} = \\frac{\\text{প্রাপ্ত মান}}{\\text{মোট মান}} \\times 100\\%, \\quad \\text{শতকরা বৃদ্ধি/হ্রাস} = \\frac{\\text{পরিবর্তন}}{\\text{প্রাথমিক মান}} \\times 100\\%$',
      explanation: 'যেকোনো লাভ, ক্ষতি বা পরিবর্তনের হিসাব সর্বদা প্রাথমিক মূল বা মূল পরিমাণের ওপর করা হয়।',
      status: 'published',
      created_at: new Date().toISOString()
    },
    {
      id: 'fm-2',
      title: 'লাভ ও ক্ষতির শতকরা হার (Profit & Loss)',
      chapter_id: 'ch-4',
      chapter_name: 'Profit and Loss (লাভ ও ক্ষতি)',
      category: 'লাভ ও ক্ষতি',
      formula_text: '$\\text{লাভ\%} = \\frac{\\text{লাভ}}{\\text{ক্রয়মূল্য}} \\times 100\\%, \\quad \\text{ক্ষতি\%} = \\frac{\\text{ক্ষতি}}{\\text{ক্রয়মূল্য}} \\times 100\\%$',
      explanation: 'ক্রয়মূল্য $CP$ এবং বিক্রয়মূল্য $SP$ হলে: $\\text{লাভ} = SP - CP$ এবং $\\text{ক্ষতি} = CP - SP$।',
      status: 'published',
      created_at: new Date().toISOString()
    },
    {
      id: 'fm-3',
      title: 'বীজগণিতীয় বর্গের অভেদসমূহ (Algebraic Identities)',
      chapter_id: 'ch-7',
      chapter_name: 'Algebra (বীজগণিত)',
      category: 'বীজগণিত',
      formula_text: '$(a+b)^2 = a^2 + 2ab + b^2, \\quad (a-b)^2 = a^2 - 2ab + b^2, \\quad a^2 - b^2 = (a+b)(a-b)$',
      explanation: 'প্রতিনিয়ত পরীক্ষায় $a+b$ এবং $ab$-এর মান দেয়া থাকলে $a^2+b^2 = (a+b)^2 - 2ab$ শর্টকাট প্রয়োগ করা হয়।',
      status: 'published',
      created_at: new Date().toISOString()
    },
    {
      id: 'fm-4',
      title: 'জন-দিন এবং নল ও চৌবাচ্চার একত্রে কাজের সূত্র',
      chapter_id: 'ch-6',
      chapter_name: 'Time and Work (সময় ও কার্য)',
      category: 'সময় ও কার্য',
      formula_text: '$\\text{একত্রে সময়} = \\frac{A \\times B}{A + B} \\text{ দিন}, \\quad \\frac{M_1 D_1 T_1}{W_1} = \\frac{M_2 D_2 T_2}{W_2}$',
      explanation: '$M_1 D_1 = M_2 D_2$ হলো লোক সংখ্যা এবং দিনের গুণফলের ধ্রুবকতার মূল নিয়ম।',
      status: 'published',
      created_at: new Date().toISOString()
    },
    {
      id: 'fm-5',
      title: 'পিথাগোরাসের উপপাদ্য ও সমকোণী ত্রিভুজ',
      chapter_id: 'ch-8',
      chapter_name: 'Geometry & Mensuration (জ্যামিতি ও পরিমিতি)',
      category: 'জ্যামিতি ও পরিমিতি',
      formula_text: '$\\text{অতিভুজ}^2 = \\text{লম্ব}^2 + \\text{ভূমি}^2 \\implies c = \\sqrt{a^2 + b^2}, \\quad \\text{ত্রিভুজের ক্ষেত্রফল} = \\frac{1}{2} \\times \\text{ভূমি} \\times \\text{উচ্চতা}$',
      explanation: 'সমকোণী ত্রিভুজের বাহুর ত্রয়ী (Pythagorean Triplets): $(3, 4, 5)$, $(6, 8, 10)$, $(5, 12, 13)$ ইত্যাদি।',
      status: 'published',
      created_at: new Date().toISOString()
    },
    {
      id: 'fm-6',
      title: 'অনুপাত ও চতুর্থাংশ সমানুপাতী',
      chapter_id: 'ch-5',
      chapter_name: 'Ratio and Proportion (অনুপাত ও সমানুপাত)',
      category: 'অনুপাত ও সমানুপাত',
      formula_text: '$\\frac{a}{b} = \\frac{c}{d} \\implies d = \\frac{b \\times c}{a}, \\quad \\text{মধ্য সমানুপাতী} = \\sqrt{a \\times b}$',
      explanation: 'দুটি পদ $a$ ও $b$-এর মধ্য সমানুপাতী (Mean Proportional) = $\\sqrt{ab}$।',
      status: 'published',
      created_at: new Date().toISOString()
    },
    {
      id: 'fm-7',
      title: 'ল.সা.গু ও গ.সা.গু এর মৌলিক সম্পর্ক',
      chapter_id: 'ch-1',
      chapter_name: 'Number System (সংখ্যা তত্ত্ব)',
      category: 'সংখ্যা তত্ত্ব',
      formula_text: '$\\text{প্রথম সংখ্যা} \\times \\text{দ্বিতীয় সংখ্যা} = \\text{ল.সা.গু} \\times \\text{গ.সা.গু}, \\quad \\text{ভগ্নাংশের ল.সা.গু} = \\frac{\\text{লবের ল.সা.গু}}{\\text{হরের গ.সা.গু}}$',
      explanation: 'ভগ্নাংশের গ.সা.গু নির্ণয় করতে হলে লবের গ.সা.গু এবং হরের ল.সা.গু করতে হয়।',
      status: 'published',
      created_at: new Date().toISOString()
    }
  ];

  return {
    users: [adminUser, ownerAdminUser, studentUser, studentUser2],
    chapters,
    questions,
    options,
    formulas,
    quiz_attempts: attempts,
    quiz_answers: []
  };
}

class Database {
  private data: DBData;

  constructor() {
    this.ensureDirectory();
    this.data = this.loadData();
  }

  private ensureDirectory() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  private loadData(): DBData {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        if (!parsed.formulas) {
          parsed.formulas = getInitialData().formulas;
        }
        if (parsed.questions && Array.isArray(parsed.questions)) {
          parsed.questions.forEach((q: any, idx: number) => {
            if (!q.level_number) {
              q.level_number = (idx % 3) + 1;
            }
          });
        }
        // Ensure Admin user bidhandascob1997@gmail.com is set with password 131997
        if (!parsed.users) parsed.users = [];
        const ownerIdx = parsed.users.findIndex((u: any) => u.email?.toLowerCase() === 'bidhandascob1997@gmail.com');
        const hashedPw = bcrypt.hashSync('131997', 10);
        if (ownerIdx >= 0) {
          parsed.users[ownerIdx].role = 'admin';
          parsed.users[ownerIdx].password_hash = hashedPw;
        } else {
          parsed.users.push({
            id: 'u-admin-owner',
            name: 'Bidhan Das (Owner Admin)',
            email: 'bidhandascob1997@gmail.com',
            phone: '9876543210',
            role: 'admin',
            password_hash: hashedPw,
            created_at: new Date().toISOString(),
          });
        }
        return parsed;
      }
    } catch (e) {
      console.error('Failed to read DB file, initializing clean database:', e);
    }
    const initial = getInitialData();
    this.saveData(initial);
    return initial;
  }

  private saveData(dataToSave?: DBData) {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(dataToSave || this.data, null, 2), 'utf-8');
    } catch (e) {
      console.error('Failed to save DB file:', e);
    }
  }

  public commit() {
    this.saveData();
  }

  // --- Users Table ---
  public findUserByEmail(email: string) {
    if (!email) return undefined;
    return this.data.users.find(u => u.email && u.email.toLowerCase() === email.toLowerCase());
  }

  public findUserByPhone(phone: string) {
    if (!phone) return undefined;
    const cleanPhone = phone.replace(/[\s\-\(\)\+]/g, '');
    if (!cleanPhone) return undefined;
    return this.data.users.find(u => {
      const uPhone = (u.phone || '').replace(/[\s\-\(\)\+]/g, '');
      return uPhone && (uPhone === cleanPhone || (cleanPhone.length >= 10 && uPhone.endsWith(cleanPhone)) || (uPhone.length >= 10 && cleanPhone.endsWith(uPhone)));
    });
  }

  public findUserByIdentifier(identifier: string) {
    if (!identifier) return undefined;
    const clean = identifier.trim();
    return this.findUserByEmail(clean) || this.findUserByPhone(clean);
  }

  public findUserById(id: string) {
    return this.data.users.find(u => u.id === id);
  }

  public createUser(user: Schema['users']) {
    this.data.users.push(user);
    this.commit();
    return user;
  }

  public getAllStudents() {
    return this.data.users
      .filter(u => u.role === 'student')
      .map(({ password_hash, ...u }) => u);
  }

  // --- Chapters Table ---
  public getChapters(includeDrafts = false) {
    let list = this.data.chapters;
    if (!includeDrafts) {
      list = list.filter(c => c.status === 'published');
    }
    return list.map(c => {
      const qCount = this.data.questions.filter(q => q.chapter_id === c.id && (includeDrafts || q.status === 'published')).length;
      return { ...c, question_count: qCount };
    });
  }

  public getChapterById(id: string) {
    return this.data.chapters.find(c => c.id === id);
  }

  public saveChapter(chapter: Chapter) {
    const idx = this.data.chapters.findIndex(c => c.id === chapter.id);
    if (idx >= 0) {
      this.data.chapters[idx] = { ...this.data.chapters[idx], ...chapter };
    } else {
      this.data.chapters.push(chapter);
    }
    this.commit();
    return chapter;
  }

  public deleteChapter(id: string) {
    this.data.chapters = this.data.chapters.filter(c => c.id !== id);
    // Cascade delete questions
    const qIds = this.data.questions.filter(q => q.chapter_id === id).map(q => q.id);
    this.data.questions = this.data.questions.filter(q => q.chapter_id !== id);
    this.data.options = this.data.options.filter(o => !qIds.includes(o.question_id));
    this.commit();
  }

  // --- Questions & Options Tables ---
  public getQuestionsByChapter(chapterId: string, levelNumber?: number | null, includeDrafts = false): Question[] {
    let list = this.data.questions.filter(q => q.chapter_id === chapterId && (includeDrafts || q.status === 'published'));
    
    if (levelNumber) {
      list = list.filter(q => (q.level_number || 1) === Number(levelNumber));
    }

    const chapter = this.getChapterById(chapterId);

    return list.map(q => {
      const opts = this.data.options.filter(o => o.question_id === q.id);
      return {
        ...q,
        level_number: q.level_number || 1,
        chapter_name: chapter?.name,
        options: opts
      };
    });
  }

  public getChapterLevels(chapterId: string) {
    const chapter = this.getChapterById(chapterId);
    if (!chapter) return [];

    const questions = this.data.questions.filter(q => q.chapter_id === chapterId && q.status === 'published');
    
    const maxLevelInQs = questions.reduce((max, q) => Math.max(max, q.level_number || 1), 1);
    const totalLevels = Math.max(10, chapter.total_levels || 10, maxLevelInQs);

    const levels = [];
    for (let lvl = 1; lvl <= totalLevels; lvl++) {
      const qsInLevel = questions.filter(q => (q.level_number || 1) === lvl);
      let diff: DifficultyLevel = 'easy';
      if (lvl >= 4 && lvl <= 7) diff = 'medium';
      if (lvl >= 8) diff = 'hard';

      levels.push({
        level_number: lvl,
        question_count: qsInLevel.length,
        difficulty: diff,
      });
    }

    return levels;
  }

  public getAllQuestions(includeDrafts = true): Question[] {
    return this.data.questions.map(q => {
      const chapter = this.getChapterById(q.chapter_id);
      const opts = this.data.options.filter(o => o.question_id === q.id);
      return {
        ...q,
        level_number: q.level_number || 1,
        chapter_name: chapter?.name,
        options: opts
      };
    });
  }

  public getQuestionById(id: string): Question | null {
    const q = this.data.questions.find(item => item.id === id);
    if (!q) return null;
    const chapter = this.getChapterById(q.chapter_id);
    const opts = this.data.options.filter(o => o.question_id === q.id);
    return {
      ...q,
      level_number: q.level_number || 1,
      chapter_name: chapter?.name,
      options: opts
    };
  }

  public saveQuestion(question: Question) {
    const qIdx = this.data.questions.findIndex(q => q.id === question.id);
    const qRecord: Schema['questions'] = {
      id: question.id,
      chapter_id: question.chapter_id,
      level_number: Number(question.level_number) || 1,
      question_text: question.question_text,
      question_image: question.question_image,
      difficulty: question.difficulty,
      explanation: question.explanation,
      status: question.status,
      created_at: question.created_at || new Date().toISOString()
    };

    if (qIdx >= 0) {
      this.data.questions[qIdx] = qRecord;
    } else {
      this.data.questions.push(qRecord);
    }

    // Replace options
    this.data.options = this.data.options.filter(o => o.question_id !== question.id);
    if (question.options && Array.isArray(question.options)) {
      this.data.options.push(...question.options);
    }

    this.commit();
    return this.getQuestionById(question.id);
  }

  public deleteQuestion(id: string) {
    this.data.questions = this.data.questions.filter(q => q.id !== id);
    this.data.options = this.data.options.filter(o => o.question_id !== id);
    this.commit();
  }

  // --- Quiz Attempts & Answers ---
  public saveQuizAttempt(attempt: QuizAttempt, answers: { question_id: string; selected_option_id: string; is_correct: boolean }[]) {
    this.data.quiz_attempts.push(attempt);
    
    for (const ans of answers) {
      this.data.quiz_answers.push({
        id: `qa-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        attempt_id: attempt.id,
        question_id: ans.question_id,
        selected_option_id: ans.selected_option_id,
        is_correct: ans.is_correct
      });
    }

    this.commit();
    return attempt;
  }

  public getUserAttempts(userId: string): QuizAttempt[] {
    return this.data.quiz_attempts
      .filter(a => a.user_id === userId)
      .sort((a, b) => new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime());
  }

  public getAttemptDetails(attemptId: string): QuizAttempt | null {
    const attempt = this.data.quiz_attempts.find(a => a.id === attemptId);
    if (!attempt) return null;

    const answersRaw = this.data.quiz_answers.filter(a => a.attempt_id === attemptId);
    const answersDetailed: QuizAnswerResult[] = answersRaw.map(ans => {
      const q = this.getQuestionById(ans.question_id);
      const correctOpt = q?.options.find(o => o.is_correct);
      return {
        question_id: ans.question_id,
        question_text: q?.question_text || '',
        question_image: q?.question_image,
        options: q?.options || [],
        selected_option_id: ans.selected_option_id,
        correct_option_id: correctOpt?.id || '',
        is_correct: ans.is_correct,
        explanation: q?.explanation
      };
    });

    return {
      ...attempt,
      answers: answersDetailed
    };
  }

  // --- Leaderboard Calculation (ORDER BY correct_answers DESC, time_taken ASC) ---
  public getLeaderboard(chapterId?: string): LeaderboardEntry[] {
    let attempts = [...this.data.quiz_attempts];
    if (chapterId) {
      attempts = attempts.filter(a => a.chapter_id === chapterId);
    }

    // Get best attempt per user or rank attempts by correct_answers DESC, time_taken ASC
    attempts.sort((a, b) => {
      if (b.correct_answers !== a.correct_answers) {
        return b.correct_answers - a.correct_answers; // Higher correct answers = better
      }
      return a.time_taken - b.time_taken; // Lower time taken = better
    });

    return attempts.map((a, index) => {
      const user = this.findUserById(a.user_id);
      return {
        rank: index + 1,
        user_id: a.user_id,
        user_name: user?.name || a.user_name || 'Anonymous Student',
        chapter_name: a.chapter_name,
        correct_answers: a.correct_answers,
        total_questions: a.total_questions,
        accuracy: a.accuracy,
        time_taken: a.time_taken,
        completed_at: a.completed_at
      };
    });
  }

  public getUserRankInLeaderboard(attemptId: string, chapterId?: string): number {
    const leaderboard = this.getLeaderboard(chapterId);
    const idx = leaderboard.findIndex(entry => {
      const att = this.data.quiz_attempts.find(a => a.id === attemptId);
      return att && entry.user_id === att.user_id && entry.correct_answers === att.correct_answers && entry.time_taken === att.time_taken;
    });
    return idx >= 0 ? idx + 1 : 1;
  }

  public getAllQuizAttemptsAdmin(): (QuizAttempt & { user_email?: string })[] {
    const list = [...this.data.quiz_attempts];
    list.sort((a, b) => new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime());
    return list.map(a => {
      const u = this.findUserById(a.user_id);
      return {
        ...a,
        user_name: u?.name || a.user_name || 'Anonymous Student',
        user_email: u?.email || 'N/A'
      };
    });
  }

  // --- Formulas Table ---
  public getFormulas(includeDrafts = false): Formula[] {
    let list = this.data.formulas || [];
    if (!includeDrafts) {
      list = list.filter(f => f.status === 'published');
    }
    return list.map(f => {
      const chapter = f.chapter_id ? this.getChapterById(f.chapter_id) : undefined;
      return {
        ...f,
        chapter_name: chapter?.name || f.chapter_name || f.category || 'General Math'
      };
    });
  }

  public getFormulaById(id: string): Formula | null {
    const f = (this.data.formulas || []).find(item => item.id === id);
    if (!f) return null;
    const chapter = f.chapter_id ? this.getChapterById(f.chapter_id) : undefined;
    return {
      ...f,
      chapter_name: chapter?.name || f.chapter_name || f.category || 'General Math'
    };
  }

  public saveFormula(formula: Formula): Formula {
    if (!this.data.formulas) this.data.formulas = [];
    const idx = this.data.formulas.findIndex(f => f.id === formula.id);
    if (idx >= 0) {
      this.data.formulas[idx] = { ...this.data.formulas[idx], ...formula };
    } else {
      this.data.formulas.push(formula);
    }
    this.commit();
    return this.getFormulaById(formula.id)!;
  }

  public deleteFormula(id: string) {
    if (!this.data.formulas) this.data.formulas = [];
    this.data.formulas = this.data.formulas.filter(f => f.id !== id);
    this.commit();
  }

  // --- Admin Metrics ---
  public getAdminStats(): AdminStats {
    const studentsCount = this.data.users.filter(u => u.role === 'student').length;
    const chaptersCount = this.data.chapters.length;
    const totalQuestions = this.data.questions.length;
    const publishedQuestions = this.data.questions.filter(q => q.status === 'published').length;
    const draftQuestions = this.data.questions.filter(q => q.status === 'draft').length;
    const totalFormulas = (this.data.formulas || []).length;
    const totalAttempts = this.data.quiz_attempts.length;

    const avgAccuracy = totalAttempts > 0 
      ? Math.round(this.data.quiz_attempts.reduce((acc, curr) => acc + curr.accuracy, 0) / totalAttempts)
      : 0;

    return {
      total_students: studentsCount,
      total_chapters: chaptersCount,
      total_questions: totalQuestions,
      published_questions: publishedQuestions,
      draft_questions: draftQuestions,
      total_formulas: totalFormulas,
      total_quizzes_attempted: totalAttempts,
      avg_accuracy: avgAccuracy
    };
  }
}

export const db = new Database();

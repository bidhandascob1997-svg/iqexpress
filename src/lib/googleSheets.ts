/**
 * Google Sheets Integration & OAuth Service
 * Connects directly to Google Sheets API using Firebase GoogleAuthProvider OAuth Access Token.
 */

import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { app } from './firebase';
import { Chapter, Question, Formula, QuizAttempt } from '../types';

export const auth = getAuth(app);

// Configure Google Auth Provider with Google Sheets Scopes
const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/spreadsheets');
provider.setCustomParameters({
  prompt: 'select_account',
});

let isSigningIn = false;
let cachedAccessToken: string | null = null;
let googleUser: FirebaseUser | null = null;

const authListeners: ((user: FirebaseUser | null, token: string | null) => void)[] = [];

/**
 * Subscribe to Google Auth changes
 */
export const subscribeGoogleAuth = (callback: (user: FirebaseUser | null, token: string | null) => void) => {
  authListeners.push(callback);
  callback(googleUser, cachedAccessToken);
  return () => {
    const idx = authListeners.indexOf(callback);
    if (idx !== -1) authListeners.splice(idx, 1);
  };
};

function notifyAuth() {
  authListeners.forEach(cb => cb(googleUser, cachedAccessToken));
}

/**
 * Initialize Auth state listener
 */
export const initGoogleAuth = () => {
  return onAuthStateChanged(auth, async (user: FirebaseUser | null) => {
    googleUser = user;
    if (!user) {
      cachedAccessToken = null;
    }
    notifyAuth();
  });
};

/**
 * Sign in with Google Popup and retrieve Sheets Access Token
 */
export const signInWithGoogleSheets = async (): Promise<{ user: FirebaseUser; accessToken: string }> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    
    if (!credential?.accessToken) {
      throw new Error('Could not obtain Google OAuth access token. Please check account permissions.');
    }

    cachedAccessToken = credential.accessToken;
    googleUser = result.user;
    notifyAuth();

    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('[Google Sheets Auth] Sign-in error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

/**
 * Get current Google Access Token
 */
export const getGoogleAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

/**
 * Sign out from Google Auth
 */
export const signOutGoogleSheets = async () => {
  await auth.signOut();
  cachedAccessToken = null;
  googleUser = null;
  notifyAuth();
};

/**
 * Create a new Google Spreadsheet for IQ Express Math
 */
export async function createNewQuizSpreadsheet(title: string = 'IQ Express Math - Data Hub'): Promise<{ spreadsheetId: string; spreadsheetUrl: string }> {
  const token = await getGoogleAccessToken();
  if (!token) throw new Error('Not connected to Google Sheets. Please sign in with Google first.');

  const body = {
    properties: {
      title,
    },
    sheets: [
      {
        properties: {
          title: 'Quiz Results',
          gridProperties: { rowCount: 100, columnCount: 10 },
        },
      },
      {
        properties: {
          title: 'Question Bank',
          gridProperties: { rowCount: 200, columnCount: 12 },
        },
      },
      {
        properties: {
          title: 'Math Formulas',
          gridProperties: { rowCount: 100, columnCount: 8 },
        },
      },
    ],
  };

  const response = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err?.error?.message || 'Failed to create Google Spreadsheet');
  }

  const data = await response.json();
  const spreadsheetId = data.spreadsheetId;
  const spreadsheetUrl = data.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;

  // Initialize Header Rows in the new sheet
  await initializeSpreadsheetHeaders(spreadsheetId, token);

  return { spreadsheetId, spreadsheetUrl };
}

/**
 * Initialize default headers in newly created spreadsheet
 */
async function initializeSpreadsheetHeaders(spreadsheetId: string, token: string) {
  const headerData = [
    {
      range: "'Quiz Results'!A1:H1",
      values: [
        ['Student Name', 'Chapter Name', 'Level Number', 'Score', 'Accuracy %', 'Time Taken (s)', 'Completed Date', 'Attempt ID']
      ],
    },
    {
      range: "'Question Bank'!A1:K1",
      values: [
        ['Chapter', 'Level', 'Question Text', 'Option A', 'Option B', 'Option C', 'Option D', 'Correct Answer', 'Difficulty', 'Explanation', 'Status']
      ],
    },
    {
      range: "'Math Formulas'!A1:F1",
      values: [
        ['Title', 'Chapter / Topic', 'Category', 'Formula (LaTeX / Text)', 'Explanation', 'Status']
      ],
    },
  ];

  await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      valueInputOption: 'USER_ENTERED',
      data: headerData,
    }),
  });
}

/**
 * Export Quiz Attempts to Google Sheet
 */
export async function exportAttemptsToGoogleSheet(
  spreadsheetId: string,
  attempts: QuizAttempt[]
): Promise<{ count: number }> {
  const token = await getGoogleAccessToken();
  if (!token) throw new Error('Not connected to Google Sheets. Please sign in with Google.');

  const rows = attempts.map(att => [
    att.user_name || 'Student',
    att.chapter_name || 'Mathematics',
    `Level ${att.level_number || 1}`,
    `${att.correct_answers} / ${att.total_questions}`,
    `${att.accuracy || Math.round((att.correct_answers / (att.total_questions || 1)) * 100)}%`,
    att.time_taken,
    new Date(att.completed_at).toLocaleString('bn-BD'),
    att.id,
  ]);

  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/'Quiz Results'!A2:append?valueInputOption=USER_ENTERED`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: rows,
      }),
    }
  );

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err?.error?.message || 'Failed to export results to Google Sheet');
  }

  return { count: rows.length };
}

/**
 * Export Questions to Google Sheet
 */
export async function exportQuestionsToGoogleSheet(
  spreadsheetId: string,
  questions: Question[],
  chapters: Chapter[]
): Promise<{ count: number }> {
  const token = await getGoogleAccessToken();
  if (!token) throw new Error('Not connected to Google Sheets. Please sign in with Google.');

  const chapterMap = new Map(chapters.map(c => [c.id, c.name]));

  const rows = questions.map(q => {
    const opts = q.options || [];
    const correctOpt = opts.find(o => o.is_correct);
    return [
      q.chapter_name || chapterMap.get(q.chapter_id) || 'Mathematics',
      `Level ${q.level_number || 1}`,
      q.question_text,
      opts[0]?.option_text || '',
      opts[1]?.option_text || '',
      opts[2]?.option_text || '',
      opts[3]?.option_text || '',
      correctOpt?.option_text || 'Option A',
      q.difficulty,
      q.explanation || '',
      q.status,
    ];
  });

  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/'Question Bank'!A2:append?valueInputOption=USER_ENTERED`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: rows,
      }),
    }
  );

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err?.error?.message || 'Failed to export questions to Google Sheet');
  }

  return { count: rows.length };
}

/**
 * Export Formulas to Google Sheet
 */
export async function exportFormulasToGoogleSheet(
  spreadsheetId: string,
  formulas: Formula[]
): Promise<{ count: number }> {
  const token = await getGoogleAccessToken();
  if (!token) throw new Error('Not connected to Google Sheets. Please sign in with Google.');

  const rows = formulas.map(f => [
    f.title,
    f.chapter_name || 'General Math',
    f.category,
    f.formula_text,
    f.explanation || '',
    f.status,
  ]);

  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/'Math Formulas'!A2:append?valueInputOption=USER_ENTERED`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: rows,
      }),
    }
  );

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err?.error?.message || 'Failed to export formulas to Google Sheet');
  }

  return { count: rows.length };
}

/**
 * Import Questions from Google Sheet
 */
export async function importQuestionsFromGoogleSheet(
  spreadsheetId: string,
  rangeName: string = 'Question Bank!A2:K100'
): Promise<Array<Partial<Question>>> {
  const token = await getGoogleAccessToken();
  if (!token) throw new Error('Not connected to Google Sheets. Please sign in with Google.');

  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(rangeName)}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err?.error?.message || 'Failed to read data from Google Sheet');
  }

  const data = await response.json();
  const rows: string[][] = data.values || [];

  const parsedQuestions: Array<Partial<Question>> = [];

  for (const row of rows) {
    if (!row || row.length < 3 || !row[2]) continue; // Skip empty question rows

    const chapterName = row[0] || 'বীজগণিত (Algebra)';
    const levelRaw = row[1] ? String(row[1]).replace(/\D/g, '') : '1';
    const levelNumber = parseInt(levelRaw, 10) || 1;
    const questionText = row[2];
    const optA = row[3] || 'অপশন A';
    const optB = row[4] || 'অপশন B';
    const optC = row[5] || 'অপশন C';
    const optD = row[6] || 'অপশন D';
    const correctVal = (row[7] || '').trim();
    const difficultyRaw = (row[8] || 'easy').toLowerCase();
    const difficulty = difficultyRaw.includes('hard') ? 'hard' : difficultyRaw.includes('med') ? 'medium' : 'easy';
    const explanation = row[9] || '';

    // Check which option is marked correct
    const isACorrect = correctVal === optA || correctVal.toLowerCase() === 'a' || correctVal.toLowerCase() === 'opt a';
    const isBCorrect = correctVal === optB || correctVal.toLowerCase() === 'b' || correctVal.toLowerCase() === 'opt b';
    const isCCorrect = correctVal === optC || correctVal.toLowerCase() === 'c' || correctVal.toLowerCase() === 'opt c';
    const isDCorrect = correctVal === optD || correctVal.toLowerCase() === 'd' || correctVal.toLowerCase() === 'opt d';

    const question: Partial<Question> = {
      chapter_name: chapterName,
      level_number: levelNumber,
      question_text: questionText,
      difficulty,
      explanation,
      status: 'published',
      options: [
        { id: 'opt_1', question_id: '', option_label: 'A', option_text: optA, is_correct: isACorrect || (!isBCorrect && !isCCorrect && !isDCorrect) },
        { id: 'opt_2', question_id: '', option_label: 'B', option_text: optB, is_correct: isBCorrect },
        { id: 'opt_3', question_id: '', option_label: 'C', option_text: optC, is_correct: isCCorrect },
        { id: 'opt_4', question_id: '', option_label: 'D', option_text: optD, is_correct: isDCorrect },
      ],
    };

    parsedQuestions.push(question);
  }

  return parsedQuestions;
}

/**
 * Fetch spreadsheet metadata
 */
export async function getSpreadsheetDetails(spreadsheetId: string) {
  const token = await getGoogleAccessToken();
  if (!token) throw new Error('Not connected to Google Sheets');

  const response = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err?.error?.message || 'Could not find spreadsheet');
  }

  return await response.json();
}


export enum QuestionType {
  MCQ = 'MCQ',
  TRUE_FALSE = 'TRUE_FALSE',
  SHORT_ANSWER = 'SHORT_ANSWER'
}

export enum Difficulty {
  EASY = 'Easy',
  MEDIUM = 'Medium',
  HARD = 'Hard'
}

export interface Question {
  id: string;
  type: QuestionType;
  text: string;
  image?: string;
  options?: string[]; // For MCQ
  correctAnswer: string;
  explanation?: string;
  points: number;
  timeLimit?: number; // In seconds
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: Difficulty;
  questions: Question[];
  createdAt: number;
}

export interface QuizResult {
  id: string;
  quizId: string;
  playerName: string;
  score: number;
  totalPossible: number;
  timeTaken: number; // In seconds
  date: number;
  accuracy: number;
}

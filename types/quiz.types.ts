export type QuestionType = 'multiple' | 'truefalse' | 'checkbox';

export interface Question {
  id: number;
  type: QuestionType;
  question: string;
  choices: Record<string, string>;
  answer: string | string[];
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  icon: string;
  timeLimit: number; // in seconds
  questions: Question[];
}

export interface QuizState {
  currentQuestionIndex: number;
  answers: Record<number, string | string[]>;
  score: number;
  timeRemaining: number;
  isActive: boolean;
  isCompleted: boolean;
}

export interface QuizResult {
  quizId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  timeSpent: number;
  completedAt: Date;
}
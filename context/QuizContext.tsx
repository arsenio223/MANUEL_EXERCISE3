import React, { createContext, ReactNode, useContext, useState } from 'react';
import { QUIZZES as INITIAL_QUIZZES } from '../constants/questions';
import { Question, Quiz } from '../types/quiz.types'; // Changed from quiz.types.ts to quiz-types.ts

interface QuizContextType {
  quizzes: Record<string, Quiz>;
  currentQuizId: string | null;
  setCurrentQuizId: (id: string | null) => void;
  addQuiz: (quiz: Quiz) => void;
  updateQuiz: (id: string, quiz: Partial<Quiz>) => void;
  deleteQuiz: (id: string) => void;
  addQuestion: (quizId: string, question: Question) => void;
  updateQuestion: (quizId: string, questionId: number, question: Partial<Question>) => void;
  deleteQuestion: (quizId: string, questionId: number) => void;
  getQuiz: (id: string) => Quiz | undefined;
}

const QuizContext = createContext<QuizContextType | undefined>(undefined);

export const QuizProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [quizzes, setQuizzes] = useState<Record<string, Quiz>>(INITIAL_QUIZZES as Record<string, Quiz>);
  const [currentQuizId, setCurrentQuizId] = useState<string | null>(null);

  const addQuiz = (quiz: Quiz) => {
    setQuizzes(prev => ({ ...prev, [quiz.id]: quiz }));
  };

  const updateQuiz = (id: string, quiz: Partial<Quiz>) => {
    setQuizzes(prev => ({
      ...prev,
      [id]: { ...prev[id], ...quiz }
    }));
  };

  const deleteQuiz = (id: string) => {
    setQuizzes(prev => {
      const newQuizzes = { ...prev };
      delete newQuizzes[id];
      return newQuizzes;
    });
  };

  const addQuestion = (quizId: string, question: Question) => {
    setQuizzes(prev => ({
      ...prev,
      [quizId]: {
        ...prev[quizId],
        questions: [...prev[quizId].questions, question]
      }
    }));
  };

  const updateQuestion = (quizId: string, questionId: number, question: Partial<Question>) => {
    setQuizzes(prev => ({
      ...prev,
      [quizId]: {
        ...prev[quizId],
        questions: prev[quizId].questions.map((q: Question) =>
          q.id === questionId ? { ...q, ...question } : q
        )
      }
    }));
  };

  const deleteQuestion = (quizId: string, questionId: number) => {
    setQuizzes(prev => ({
      ...prev,
      [quizId]: {
        ...prev[quizId],
        questions: prev[quizId].questions.filter((q: Question) => q.id !== questionId)
      }
    }));
  };

  const getQuiz = (id: string) => quizzes[id];

  return (
    <QuizContext.Provider value={{
      quizzes,
      currentQuizId,
      setCurrentQuizId,
      addQuiz,
      updateQuiz,
      deleteQuiz,
      addQuestion,
      updateQuestion,
      deleteQuestion,
      getQuiz,
    }}>
      {children}
    </QuizContext.Provider>
  );
};

export const useQuizContext = () => {
  const context = useContext(QuizContext);
  if (!context) {
    throw new Error('useQuizContext must be used within a QuizProvider');
  }
  return context;
};
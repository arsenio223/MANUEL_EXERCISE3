import { useCallback, useEffect, useRef, useState } from 'react';
import { Question, QuizState } from '../types/quiz.types';

export const useQuiz = (questions: Question[], timeLimit?: number) => {
  const [state, setState] = useState<QuizState>({
    currentQuestionIndex: 0,
    answers: {},
    score: 0,
    timeRemaining: timeLimit || 0,
    isActive: true,
    isCompleted: false,
  });

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Start timer when component mounts
  useEffect(() => {
    // Don't start timer if no time limit or quiz is completed
    if (!timeLimit || state.isCompleted) {
      return;
    }

    console.log('Timer started with limit:', timeLimit, 'Current time:', state.timeRemaining);

    // Clear any existing timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    // Start new timer
    timerRef.current = setInterval(() => {
      setState((prev: QuizState) => {
        // Don't decrement if already completed
        if (prev.isCompleted) {
          return prev;
        }
        
        // Decrement time if greater than 0
        if (prev.timeRemaining > 0) {
          const newTime = prev.timeRemaining - 1;
          console.log('Timer tick:', newTime);
          return {
            ...prev,
            timeRemaining: newTime,
          };
        }
        
        return prev;
      });
    }, 1000);

    // Cleanup timer on unmount
    return () => {
      console.log('Timer cleaned up');
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [timeLimit]); // Only re-run if timeLimit changes

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  const selectAnswer = (questionId: number, answer: string | string[]) => {
    setState((prev: QuizState) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [questionId]: answer,
      },
    }));
  };

  const goToNextQuestion = () => {
    setState((prev: QuizState) => ({
      ...prev,
      currentQuestionIndex: Math.min(
        prev.currentQuestionIndex + 1,
        questions.length - 1
      ),
    }));
  };

  const goToPreviousQuestion = () => {
    setState((prev: QuizState) => ({
      ...prev,
      currentQuestionIndex: Math.max(prev.currentQuestionIndex - 1, 0),
    }));
  };

  const calculateScore = (): number => {
    let score = 0;
    questions.forEach((q) => {
      const userAnswer = state.answers[q.id];
      const correctAnswer = q.answer;

      if (Array.isArray(correctAnswer) && Array.isArray(userAnswer)) {
        if (
          correctAnswer.length === userAnswer.length &&
          correctAnswer.every((ans) => userAnswer.includes(ans))
        ) {
          score++;
        }
      } else if (userAnswer === correctAnswer) {
        score++;
      }
    });
    return score;
  };

  const completeQuiz = useCallback(() => {
    setState((prev: QuizState) => ({
      ...prev,
      isCompleted: true,
    }));
    
    // Stop timer when quiz is completed
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const isLastQuestion = state.currentQuestionIndex === questions.length - 1;
  const isFirstQuestion = state.currentQuestionIndex === 0;
  const currentQuestion = questions[state.currentQuestionIndex];
  const progress = ((state.currentQuestionIndex + 1) / questions.length) * 100;

  return {
    state,
    currentQuestion,
    isLastQuestion,
    isFirstQuestion,
    progress,
    selectAnswer,
    goToNextQuestion,
    goToPreviousQuestion,
    calculateScore,
    completeQuiz,
  };
};
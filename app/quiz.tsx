import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { QUIZZES } from '../constants/questions';

export default function QuizScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, any>>({});
  const [highestScore, setHighestScore] = useState(0);
  const [warningVisible, setWarningVisible] = useState(false);

  // Get the first quiz's questions (computer-fundamentals)
  const firstQuizId = Object.keys(QUIZZES)[0];
  const currentQuiz = QUIZZES[firstQuizId as keyof typeof QUIZZES];
  const questions = currentQuiz?.questions || [];

  // Debug: Check what's in questions
  useEffect(() => {
    console.log('Quiz loaded:', currentQuiz?.title);
    console.log('Questions count:', questions.length);
  }, []);

  // Check if questions exist and have data
  useEffect(() => {
    if (!questions || questions.length === 0) {
      Alert.alert(
        'Error',
        'No questions available. Please check your questions file.',
        [
          {
            text: 'Go Back',
            onPress: () => router.back(),
          },
        ]
      );
    }
  }, []);

  // Safely get current question with null check
  const currentQuestion = questions.length > 0 ? questions[currentIndex] : null;
  const totalQuestions = questions.length;

  // If no questions, show loading or error state
  if (!questions || questions.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={60} color="#FF5252" />
          <Text style={styles.errorText}>No questions available</Text>
          <TouchableOpacity
            style={styles.errorButton}
            onPress={() => router.back()}
          >
            <Text style={styles.errorButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Calculate unanswered questions
  const getUnansweredQuestions = () => {
    return questions.filter((q) => !selectedAnswers[q.id]);
  };

  const handleAnswerSelect = (answerKey: string | string[]) => {
    if (!currentQuestion) return;
    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestion.id]: answerKey,
    });
  };

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const calculateScore = () => {
    let score = 0;
    questions.forEach((q) => {
      const userAnswer = selectedAnswers[q.id];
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

  const handleSubmit = () => {
    const unansweredQuestions = getUnansweredQuestions();
    
    if (unansweredQuestions.length > 0) {
      setWarningVisible(true);
    } else {
      const score = calculateScore();
      const newHighestScore = Math.max(score, highestScore);
      setHighestScore(newHighestScore);
      router.push({
        pathname: '/results',
        params: {
          score: score.toString(),
          total: totalQuestions.toString(),
          highestScore: newHighestScore.toString(),
        },
      });
    }
  };

  const renderChoices = () => {
    if (!currentQuestion) return null;
    
    const choices = currentQuestion.choices;
    const selectedValue = selectedAnswers[currentQuestion.id];

    return Object.entries(choices).map(([key, value]) => {
      const isSelected = Array.isArray(selectedValue)
        ? selectedValue.includes(key)
        : selectedValue === key;

      return (
        <TouchableOpacity
          key={key}
          style={[styles.choiceButton, isSelected && styles.selectedChoice]}
          onPress={() => {
            if (currentQuestion.type === 'checkbox') {
              const currentSelected = selectedAnswers[currentQuestion.id] || [];
              const newSelected = Array.isArray(currentSelected)
                ? currentSelected.includes(key)
                  ? currentSelected.filter((k) => k !== key)
                  : [...currentSelected, key]
                : [key];
              handleAnswerSelect(newSelected);
            } else {
              handleAnswerSelect(key);
            }
          }}
        >
          <Text style={[styles.choiceKey, isSelected && styles.selectedChoiceText]}>
            {key}
          </Text>
          <Text style={[styles.choiceText, isSelected && styles.selectedChoiceText]}>
            {value}
          </Text>
          {isSelected && (
            <Ionicons 
              name={currentQuestion.type === 'checkbox' ? "checkbox" : "checkmark-circle"} 
              size={20} 
              color="#4CAF50" 
            />
          )}
        </TouchableOpacity>
      );
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Quiz Title Header */}
      <View style={styles.quizHeader}>
        <Text style={styles.quizTitle}>{currentQuiz?.title}</Text>
      </View>

      {/* Warning Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={warningVisible}
        onRequestClose={() => setWarningVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIconContainer}>
              <Ionicons name="warning" size={50} color="#FFA726" />
            </View>
            
            <Text style={styles.modalTitle}>Incomplete Quiz</Text>
            
            <Text style={styles.modalMessage}>
              Please answer all questions before submitting.
            </Text>
            
            <View style={styles.modalStats}>
              <Text style={styles.modalStatsText}>
                Answered: {Object.keys(selectedAnswers).length} / {totalQuestions}
              </Text>
              <Text style={styles.modalStatsText}>
                Unanswered: {getUnansweredQuestions().length} / {totalQuestions}
              </Text>
            </View>
            
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setWarningVisible(false)}
            >
              <Text style={styles.modalButtonText}>Continue Quiz</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.questionCount}>
          Question {currentIndex + 1} of {totalQuestions}
        </Text>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${((currentIndex + 1) / totalQuestions) * 100}%` },
            ]}
          />
        </View>
        
        {/* Answer Counter */}
        <View style={styles.counterContainer}>
          <Ionicons name="checkmark-done-circle" size={16} color="#4CAF50" />
          <Text style={styles.counterText}>
            {Object.keys(selectedAnswers).length} / {totalQuestions} Answered
          </Text>
        </View>
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.questionText}>{currentQuestion?.question}</Text>
        
        {/* Question Type Badge */}
        <View style={styles.typeBadge}>
          <Text style={styles.typeBadgeText}>
            {currentQuestion?.type === 'multiple' ? 'Multiple Choice' : 
             currentQuestion?.type === 'truefalse' ? 'True or False' : 
             'Select all that apply'}
          </Text>
        </View>
        
        <View style={styles.choicesContainer}>{renderChoices()}</View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.navButton, currentIndex === 0 && styles.disabledButton]}
          onPress={handlePrevious}
          disabled={currentIndex === 0}
        >
          <Ionicons name="arrow-back" size={20} color="white" />
          <Text style={styles.navButtonText}>Previous</Text>
        </TouchableOpacity>

        {currentIndex === totalQuestions - 1 ? (
          <TouchableOpacity 
            style={styles.submitButton} 
            onPress={handleSubmit}
          >
            <Text style={styles.submitButtonText}>Submit Quiz</Text>
            <Ionicons name="checkmark" size={20} color="white" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            style={styles.navButton} 
            onPress={handleNext}
          >
            <Text style={styles.navButtonText}>Next</Text>
            <Ionicons name="arrow-forward" size={20} color="white" />
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  quizHeader: {
    backgroundColor: '#6366F1',
    padding: 15,
    alignItems: 'center',
  },
  quizTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#666',
    marginTop: 10,
    marginBottom: 20,
  },
  errorButton: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  errorButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  questionCount: {
    fontSize: 16,
    color: '#666',
    marginBottom: 10,
    fontWeight: '500',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
  },
  counterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 5,
  },
  counterText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  questionText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
    lineHeight: 32,
  },
  typeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 20,
  },
  typeBadgeText: {
    color: '#1976D2',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  choicesContainer: {
    gap: 12,
  },
  choiceButton: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  selectedChoice: {
    backgroundColor: '#E8F5E9',
    borderColor: '#4CAF50',
  },
  choiceKey: {
    fontSize: 16,
    fontWeight: '700',
    color: '#666',
    width: 30,
  },
  choiceText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  selectedChoiceText: {
    color: '#2E7D32',
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 25,
    backgroundColor: '#2196F3',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  disabledButton: {
    backgroundColor: '#ccc',
    opacity: 0.6,
  },
  navButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 25,
    backgroundColor: '#4CAF50',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 30,
    width: '80%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFF3E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  modalMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalStats: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    borderRadius: 12,
    width: '100%',
    marginBottom: 20,
  },
  modalStatsText: {
    fontSize: 14,
    color: '#444',
    textAlign: 'center',
    marginVertical: 3,
    fontWeight: '500',
  },
  modalButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
    width: '100%',
    alignItems: 'center',
  },
  modalButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useQuizContext } from '../../context/QuizContext';

export default function QuizScreen() {
  const { id } = useLocalSearchParams();
  const { getQuiz } = useQuizContext();
  const quiz = getQuiz(id as string);
  
  // State
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, any>>({});
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  
  // Animation
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  
  // Refs
  const timerRef = useRef<NodeJS.Timeout | number | null>(null);
  const alertShown = useRef(false);

  const questions = quiz?.questions || [];
  const currentQuestion = questions[currentIndex];
  const totalQuestions = questions.length;

  // Animation effect
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, [currentIndex]);

  // Initialize timer when quiz loads
  useEffect(() => {
    if (quiz) {
      console.log('✅ Quiz loaded, setting timer to:', quiz.timeLimit);
      setTimeLeft(quiz.timeLimit);
    }
    
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [quiz]);

  // Start timer
  useEffect(() => {
    if (timeLeft <= 0 || quizCompleted || timerRef.current) return;

    console.log('🚀 Starting timer with', timeLeft, 'seconds');
    
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        const newTime = prev - 1;
        
        if (newTime === 0) {
          console.log('🔥 Time reached zero!');
          
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          
          if (!alertShown.current && !quizCompleted) {
            alertShown.current = true;
            setQuizCompleted(true);
            
            let score = 0;
            questions.forEach(q => {
              const userAns = answers[q.id];
              const correctAns = q.answer;
              
              if (Array.isArray(correctAns) && Array.isArray(userAns)) {
                if (correctAns.length === userAns.length &&
                    correctAns.every(a => userAns.includes(a))) {
                  score++;
                }
              } else if (userAns === correctAns) {
                score++;
              }
            });
            
            router.replace({
              pathname: '/quiz/results/[id]',
              params: {
                id: id as string,
                score: score.toString(),
                total: totalQuestions.toString(),
                timeExpired: 'true',
              },
            });
          }
        }
        
        return newTime < 0 ? 0 : newTime;
      });
    }, 1000);
    
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [timeLeft, quizCompleted]);

  const handleAnswerSelect = (questionId: number, answer: string | string[]) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
    
    // Small haptic feedback animation
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex(currentIndex + 1);
      // Reset animation
      fadeAnim.setValue(0);
      scaleAnim.setValue(0.9);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      // Reset animation
      fadeAnim.setValue(0);
      scaleAnim.setValue(0.9);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  const handleSubmit = () => {
    if (quizCompleted) return;
    
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    const unanswered = questions.filter(q => !answers[q.id]).length;
    
    if (unanswered > 0) {
      Alert.alert(
        '⚠️ Incomplete Quiz',
        `You have ${unanswered} unanswered question(s). Submit anyway?`,
        [
          { text: 'Review', style: 'cancel' },
          {
            text: 'Submit',
            onPress: () => {
              setQuizCompleted(true);
              let score = 0;
              questions.forEach(q => {
                const userAns = answers[q.id];
                const correctAns = q.answer;
                
                if (Array.isArray(correctAns) && Array.isArray(userAns)) {
                  if (correctAns.length === userAns.length &&
                      correctAns.every(a => userAns.includes(a))) {
                    score++;
                  }
                } else if (userAns === correctAns) {
                  score++;
                }
              });
              
              router.replace({
                pathname: '/quiz/results/[id]',
                params: {
                  id: id as string,
                  score: score.toString(),
                  total: totalQuestions.toString(),
                },
              });
            },
          },
        ]
      );
    } else {
      setQuizCompleted(true);
      let score = 0;
      questions.forEach(q => {
        const userAns = answers[q.id];
        const correctAns = q.answer;
        
        if (Array.isArray(correctAns) && Array.isArray(userAns)) {
          if (correctAns.length === userAns.length &&
              correctAns.every(a => userAns.includes(a))) {
            score++;
          }
        } else if (userAns === correctAns) {
          score++;
        }
      });
      
      router.replace({
        pathname: '/quiz/results/[id]',
        params: {
          id: id as string,
          score: score.toString(),
          total: totalQuestions.toString(),
        },
      });
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const getTimerColor = () => {
    if (timeLeft > 60) return '#FFFFFF';
    if (timeLeft > 30) return '#F59E0B';
    if (timeLeft > 10) return '#EF4444';
    return '#EF4444';
  };

  const getTimerBgColor = () => {
    if (timeLeft > 60) return 'rgba(255,255,255,0.2)';
    if (timeLeft > 30) return 'rgba(245,158,11,0.3)';
    if (timeLeft > 10) return 'rgba(239,68,68,0.3)';
    return 'rgba(239,68,68,0.5)';
  };

  const getProgressColor = () => {
    const progress = ((currentIndex + 1) / totalQuestions) * 100;
    if (progress < 30) return '#EF4444';
    if (progress < 60) return '#F59E0B';
    if (progress < 80) return '#10B981';
    return '#6366F1';
  };

  if (!quiz) {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={['#6366F1', '#8B5CF6', '#EC4899']}
          style={styles.errorContainer}
        >
          <View style={styles.errorContent}>
            <View style={styles.errorIconContainer}>
              <Ionicons name="alert-circle" size={80} color="#FFFFFF" />
            </View>
            <Text style={styles.errorTitle}>Quiz Not Found</Text>
            <Text style={styles.errorText}>The quiz you're looking for doesn't exist</Text>
            <TouchableOpacity style={styles.errorButton} onPress={() => router.back()}>
              <LinearGradient
                colors={['#FFFFFF', '#F3F4F6']}
                style={styles.errorButtonGradient}
              >
                <Ionicons name="arrow-back" size={20} color="#6366F1" />
                <Text style={styles.errorButtonText}>Go Back</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header with Timer */}
      <LinearGradient
        colors={['#6366F1', '#8B5CF6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          
          <View style={[styles.timerContainer, { backgroundColor: getTimerBgColor() }]}>
            <Ionicons name="timer-outline" size={20} color={getTimerColor()} />
            <Text style={[styles.timerText, { color: getTimerColor() }]}>
              {formatTime(timeLeft)}
            </Text>
          </View>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.quizTitle}>{quiz.title}</Text>
            <Text style={styles.questionCount}>
              {currentIndex + 1}/{totalQuestions}
            </Text>
          </View>
          
          <View style={styles.progressBarContainer}>
            <View style={styles.progressBar}>
              <LinearGradient
                colors={['#6366F1', '#EC4899']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.progressFill, { width: `${((currentIndex + 1) / totalQuestions) * 100}%` }]}
              />
            </View>
          </View>

          {/* Answer Counter */}
          <View style={styles.counterContainer}>
            <View style={styles.counterBadge}>
              <Ionicons name="checkmark-circle" size={16} color="#10B981" />
              <Text style={styles.counterText}>
                {Object.keys(answers).length} of {totalQuestions} Answered
              </Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* Question Card */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View 
          style={[
            styles.questionCard,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }]
            }
          ]}
        >
          {/* Question Type Badge */}
          <View style={styles.typeBadgeContainer}>
            <LinearGradient
              colors={
                currentQuestion?.type === 'multiple' ? ['#3B82F6', '#60A5FA'] :
                currentQuestion?.type === 'truefalse' ? ['#F59E0B', '#FBBF24'] :
                ['#10B981', '#34D399']
              }
              style={styles.typeBadge}
            >
              <Ionicons 
                name={
                  currentQuestion?.type === 'multiple' ? 'list' :
                  currentQuestion?.type === 'truefalse' ? 'swap-horizontal' :
                  'checkbox-outline'
                }
                size={16}
                color="#FFFFFF"
              />
              <Text style={styles.typeBadgeText}>
                {currentQuestion?.type === 'multiple' ? 'Multiple Choice' :
                 currentQuestion?.type === 'truefalse' ? 'True or False' :
                 'Select All That Apply'}
              </Text>
            </LinearGradient>
          </View>

          {/* Question Text */}
          <Text style={styles.questionText}>
            {currentQuestion?.question}
          </Text>

          {/* Choices */}
          <View style={styles.choicesContainer}>
            {currentQuestion && Object.entries(currentQuestion.choices).map(([key, value]) => {
              const isSelected = Array.isArray(answers[currentQuestion.id])
                ? answers[currentQuestion.id]?.includes(key)
                : answers[currentQuestion.id] === key;

              return (
                <TouchableOpacity
                  key={key}
                  style={styles.choiceWrapper}
                  onPress={() => {
                    if (currentQuestion.type === 'checkbox') {
                      const current = answers[currentQuestion.id] || [];
                      const newSelected = Array.isArray(current)
                        ? current.includes(key)
                          ? current.filter(k => k !== key)
                          : [...current, key]
                        : [key];
                      handleAnswerSelect(currentQuestion.id, newSelected);
                    } else {
                      handleAnswerSelect(currentQuestion.id, key);
                    }
                  }}
                  activeOpacity={0.7}
                  disabled={quizCompleted}
                >
                  <LinearGradient
                    colors={isSelected 
                      ? ['#6366F1', '#8B5CF6', '#EC4899']
                      : ['#FFFFFF', '#F9FAFB']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.choiceButton}
                  >
                    <View style={[styles.choiceKeyContainer, isSelected && styles.selectedChoiceKey]}>
                      <Text style={[styles.choiceKey, isSelected && styles.selectedChoiceKeyText]}>
                        {key}
                      </Text>
                    </View>
                    
                    <Text style={[styles.choiceText, isSelected && styles.selectedChoiceText]}>
                      {value}
                    </Text>
                    
                    {isSelected && (
                      <View style={styles.checkIcon}>
                        <Ionicons 
                          name={currentQuestion.type === 'checkbox' ? "checkbox" : "checkmark-circle"} 
                          size={24} 
                          color="#FFFFFF" 
                        />
                      </View>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              );
            })}
          </View>
        </Animated.View>
      </ScrollView>

      {/* Navigation Footer */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.navButton, currentIndex === 0 && styles.disabledButton]}
          onPress={handlePrevious}
          disabled={currentIndex === 0 || quizCompleted}
        >
          <LinearGradient
            colors={currentIndex === 0 ? ['#E5E7EB', '#D1D5DB'] : ['#FFFFFF', '#F9FAFB']}
            style={styles.navButtonGradient}
          >
            <Ionicons 
              name="arrow-back" 
              size={20} 
              color={currentIndex === 0 ? '#9CA3AF' : '#6366F1'} 
            />
            <Text style={[styles.navButtonText, currentIndex === 0 && styles.disabledNavText]}>
              Previous
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        {currentIndex === totalQuestions - 1 ? (
          <TouchableOpacity
            style={styles.navButton}
            onPress={handleSubmit}
            disabled={quizCompleted}
          >
            <LinearGradient
              colors={['#10B981', '#34D399']}
              style={styles.submitButtonGradient}
            >
              <Text style={styles.submitButtonText}>Submit Quiz</Text>
              <Ionicons name="checkmark" size={20} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.navButton}
            onPress={handleNext}
            disabled={quizCompleted}
          >
            <LinearGradient
              colors={['#6366F1', '#8B5CF6', '#EC4899']}
              style={styles.navButtonGradient}
            >
              <Text style={styles.navButtonText}>Next</Text>
              <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContent: {
    alignItems: 'center',
    padding: 20,
  },
  errorIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  errorTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  errorText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    marginBottom: 30,
  },
  errorButton: {
    borderRadius: 30,
    overflow: 'hidden',
  },
  errorButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingVertical: 15,
    gap: 10,
  },
  errorButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6366F1',
  },
  header: {
    padding: 20,
    paddingTop: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 25,
    gap: 6,
  },
  timerText: {
    fontSize: 16,
    fontWeight: '700',
  },
  progressSection: {
    marginTop: 5,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  quizTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  questionCount: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },
  progressBarContainer: {
    marginBottom: 10,
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  counterContainer: {
    alignItems: 'flex-start',
  },
  counterBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  counterText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  questionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  typeBadgeContainer: {
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 25,
    gap: 6,
  },
  typeBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  questionText: {
    fontSize: 22,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 20,
    lineHeight: 32,
  },
  choicesContainer: {
    gap: 12,
  },
  choiceWrapper: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  choiceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  choiceKeyContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  selectedChoiceKey: {
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  choiceKey: {
    fontSize: 16,
    fontWeight: '700',
    color: '#4B5563',
  },
  selectedChoiceKeyText: {
    color: '#FFFFFF',
  },
  choiceText: {
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
  },
  selectedChoiceText: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  checkIcon: {
    marginLeft: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  navButton: {
    flex: 1,
    marginHorizontal: 6,
    borderRadius: 15,
    overflow: 'hidden',
  },
  navButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  submitButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  navButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6366F1',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  disabledButton: {
    opacity: 0.5,
  },
  disabledNavText: {
    color: '#9CA3AF',
  },
});
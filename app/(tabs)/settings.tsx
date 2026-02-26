import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useQuizContext } from '../../context/QuizContext';
import { Question, QuestionType } from '../../types/quiz.types';

export default function SettingsScreen() {
  const { quizzes, updateQuiz, addQuestion, updateQuestion, deleteQuestion } = useQuizContext();
  const [selectedQuizId, setSelectedQuizId] = useState<string>('computer-fundamentals');
  const [showTimerModal, setShowTimerModal] = useState(false);
  const [timerValue, setTimerValue] = useState('10');
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [questionToDelete, setQuestionToDelete] = useState<{quizId: string, questionId: number} | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  
  const selectedQuiz = quizzes[selectedQuizId];

  const handleSaveTimer = () => {
    const timeLimit = parseInt(timerValue);
    if (isNaN(timeLimit) || timeLimit < 5) {
      Alert.alert('Error', 'Please enter a valid time (minimum 5 seconds)');
      return;
    }
    updateQuiz(selectedQuizId, { timeLimit });
    setShowTimerModal(false);
    Alert.alert('Success', `Timer set to ${timeLimit} seconds`);
  };

  const handleAddQuestion = () => {
    setEditingQuestion({
      id: Date.now(),
      type: 'multiple',
      question: '',
      choices: { A: '', B: '', C: '', D: '' },
      answer: '',
    });
    setShowQuestionModal(true);
  };

  const handleEditQuestion = (question: Question) => {
    setEditingQuestion({ ...question });
    setShowQuestionModal(true);
  };

  const handleDeleteQuestion = (quizId: string, questionId: number) => {
    setQuestionToDelete({ quizId, questionId });
    setShowDeleteModal(true);
  };

  const confirmDeleteQuestion = () => {
    if (questionToDelete) {
      deleteQuestion(questionToDelete.quizId, questionToDelete.questionId);
      setShowDeleteModal(false);
      setQuestionToDelete(null);
      setRefreshKey(prev => prev + 1);
      Alert.alert('Success', 'Question deleted successfully');
    }
  };

  const handleSaveQuestion = () => {
    if (!editingQuestion) return;

    if (!editingQuestion.question.trim()) {
      Alert.alert('Error', 'Please enter a question');
      return;
    }

    if (editingQuestion.type === 'truefalse') {
      if (!editingQuestion.choices.A?.trim() || !editingQuestion.choices.B?.trim()) {
        Alert.alert('Error', 'Please fill in both choices');
        return;
      }
    } else {
      const emptyChoices = Object.values(editingQuestion.choices).some(c => !c?.trim());
      if (emptyChoices) {
        Alert.alert('Error', 'Please fill in all choices');
        return;
      }
    }

    if (!editingQuestion.answer || 
        (Array.isArray(editingQuestion.answer) && editingQuestion.answer.length === 0)) {
      Alert.alert('Error', 'Please select the correct answer');
      return;
    }

    const existingQuestion = selectedQuiz?.questions.find(q => q.id === editingQuestion.id);
    
    if (existingQuestion) {
      updateQuestion(selectedQuizId, editingQuestion.id, editingQuestion);
      Alert.alert('Success', 'Question updated successfully');
    } else {
      addQuestion(selectedQuizId, editingQuestion);
      Alert.alert('Success', 'Question added successfully');
    }

    setRefreshKey(prev => prev + 1);
    setShowQuestionModal(false);
    setEditingQuestion(null);
  };

  const renderQuestionItem = ({ item, index }: { item: Question; index: number }) => (
    <View style={styles.questionItem}>
      <View style={styles.questionHeader}>
        <View style={styles.questionBadge}>
          <Text style={styles.questionNumber}>Q{index + 1}</Text>
        </View>
        <View style={[styles.typePill, 
          item.type === 'multiple' ? styles.multiplePill :
          item.type === 'truefalse' ? styles.truefalsePill :
          styles.checkboxPill
        ]}>
          <Ionicons 
            name={item.type === 'multiple' ? 'list' : 
                  item.type === 'truefalse' ? 'swap-horizontal' : 
                  'checkbox-outline'} 
            size={14} 
            color="#FFFFFF" 
          />
          <Text style={styles.typePillText}>
            {item.type === 'multiple' ? 'Multiple' : 
             item.type === 'truefalse' ? 'True/False' : 
             'Checkbox'}
          </Text>
        </View>
      </View>

      <Text style={styles.questionText}>{item.question}</Text>
      
      <View style={styles.choicesGrid}>
        {Object.entries(item.choices).map(([key, value]) => {
          const isCorrect = Array.isArray(item.answer) 
            ? item.answer.includes(key)
            : item.answer === key;
          
          return (
            <View key={key} style={[styles.choicePill, isCorrect && styles.correctChoicePill]}>
              <Text style={[styles.choiceKey, isCorrect && styles.correctChoiceText]}>{key}</Text>
              <Text style={[styles.choiceValue, isCorrect && styles.correctChoiceText]} numberOfLines={1}>
                {value}
              </Text>
              {isCorrect && (
                <Ionicons name="checkmark-circle" size={16} color="#10B981" />
              )}
            </View>
          );
        })}
      </View>

      <View style={styles.questionActions}>
        <TouchableOpacity style={styles.actionPill} onPress={() => handleEditQuestion(item)}>
          <Ionicons name="pencil" size={18} color="#6366F1" />
          <Text style={styles.actionText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionPill, styles.deletePill]} onPress={() => handleDeleteQuestion(selectedQuizId, item.id)}>
          <Ionicons name="trash" size={18} color="#EF4444" />
          <Text style={[styles.actionText, styles.deleteText]}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#6366F1', '#8B5CF6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.title}>Settings</Text>
            <Text style={styles.subtitle}>Customize your quiz experience</Text>
          </View>
          <View style={styles.headerIcon}>
            <Ionicons name="settings" size={30} color="#FFFFFF" />
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Quiz Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Quiz</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {Object.values(quizzes).map((quiz) => (
              <TouchableOpacity
                key={quiz.id}
                style={[
                  styles.quizChip,
                  selectedQuizId === quiz.id && styles.selectedQuizChip,
                ]}
                onPress={() => {
                  setSelectedQuizId(quiz.id);
                  setRefreshKey(prev => prev + 1);
                }}
              >
                <Text style={styles.quizChipIcon}>{quiz.icon}</Text>
                <Text style={[
                  styles.quizChipText,
                  selectedQuizId === quiz.id && styles.selectedQuizChipText,
                ]}>
                  {quiz.title}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Timer Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Timer Settings</Text>
          <View style={styles.timerCard}>
            <View style={styles.timerInfo}>
              <View style={styles.timerIconContainer}>
                <Ionicons name="timer" size={32} color="#6366F1" />
              </View>
              <View style={styles.timerTextContainer}>
                <Text style={styles.timerLabel}>Time Limit</Text>
                <Text style={styles.timerValue}>
                  {selectedQuiz?.timeLimit || 10} seconds
                </Text>
              </View>
            </View>
            
            <TouchableOpacity
              style={styles.configureButton}
              onPress={() => {
                setTimerValue((selectedQuiz?.timeLimit || 10).toString());
                setShowTimerModal(true);
              }}
            >
              <LinearGradient
                colors={['#6366F1', '#8B5CF6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.configureGradient}
              >
                <Ionicons name="settings-outline" size={18} color="#FFFFFF" />
                <Text style={styles.configureButtonText}>Configure</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>

        {/* Questions Management */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Questions</Text>
              <Text style={styles.questionCount}>{selectedQuiz?.questions.length || 0} total</Text>
            </View>
            <TouchableOpacity style={styles.addButton} onPress={handleAddQuestion}>
              <LinearGradient
                colors={['#10B981', '#34D399']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.addButtonGradient}
              >
                <Ionicons name="add" size={20} color="#FFFFFF" />
                <Text style={styles.addButtonText}>Add Question</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {selectedQuiz?.questions.length === 0 ? (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconContainer}>
                <Ionicons name="help-circle-outline" size={50} color="#9CA3AF" />
              </View>
              <Text style={styles.emptyText}>No questions yet</Text>
              <Text style={styles.emptySubtext}>Tap the button above to create your first question</Text>
            </View>
          ) : (
            <FlatList
              key={refreshKey}
              data={selectedQuiz?.questions}
              renderItem={renderQuestionItem}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              contentContainerStyle={styles.questionsList}
            />
          )}
        </View>
      </ScrollView>

      {/* Timer Modal */}
      <Modal visible={showTimerModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Configure Timer</Text>
              <TouchableOpacity onPress={() => setShowTimerModal(false)}>
                <Ionicons name="close" size={24} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <View style={styles.timerPreview}>
                <Ionicons name="timer-outline" size={60} color="#6366F1" />
                <Text style={styles.timerPreviewText}>{timerValue}s</Text>
              </View>

              <TextInput
                style={styles.timerInput}
                value={timerValue}
                onChangeText={setTimerValue}
                keyboardType="numeric"
                placeholder="Enter seconds"
                placeholderTextColor="#9CA3AF"
              />

              <View style={styles.presetButtons}>
                {['5', '10', '30', '60'].map((preset) => (
                  <TouchableOpacity
                    key={preset}
                    style={styles.presetButton}
                    onPress={() => setTimerValue(preset)}
                  >
                    <Text style={styles.presetButtonText}>{preset}s</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.cancelModalButton} onPress={() => setShowTimerModal(false)}>
                <Text style={styles.cancelModalText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveModalButton} onPress={handleSaveTimer}>
                <LinearGradient
                  colors={['#6366F1', '#8B5CF6']}
                  style={styles.saveGradient}
                >
                  <Text style={styles.saveModalText}>Save Timer</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Question Modal */}
      <Modal visible={showQuestionModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.questionModal]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingQuestion?.id && selectedQuiz?.questions.find(q => q.id === editingQuestion.id)
                  ? 'Edit Question'
                  : 'New Question'}
              </Text>
              <TouchableOpacity onPress={() => {
                setShowQuestionModal(false);
                setEditingQuestion(null);
              }}>
                <Ionicons name="close" size={24} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.inputLabel}>Question Type</Text>
              <View style={styles.typeSelector}>
                {(['multiple', 'truefalse', 'checkbox'] as QuestionType[]).map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.typeOption,
                      editingQuestion?.type === type && styles.selectedType,
                    ]}
                    onPress={() => {
                      if (!editingQuestion) return;
                      
                      let newChoices;
                      if (type === 'truefalse') {
                        newChoices = { A: 'True', B: 'False' };
                      } else {
                        newChoices = { A: '', B: '', C: '', D: '' };
                      }
                      
                      setEditingQuestion({
                        ...editingQuestion,
                        type,
                        choices: newChoices,
                        answer: type === 'checkbox' ? [] : '',
                      });
                    }}
                  >
                    <Ionicons 
                      name={type === 'multiple' ? 'list' : 
                            type === 'truefalse' ? 'swap-horizontal' : 
                            'checkbox-outline'} 
                      size={18} 
                      color={editingQuestion?.type === type ? '#FFFFFF' : '#4B5563'} 
                    />
                    <Text style={[
                      styles.typeOptionText,
                      editingQuestion?.type === type && styles.selectedTypeText,
                    ]}>
                      {type === 'multiple' ? 'Multiple' :
                       type === 'truefalse' ? 'True/False' : 'Checkbox'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>Question</Text>
              <TextInput
                style={styles.questionInput}
                value={editingQuestion?.question}
                onChangeText={(text) => setEditingQuestion(prev =>
                  prev ? { ...prev, question: text } : null
                )}
                placeholder="Enter your question"
                multiline
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.inputLabel}>Choices</Text>
              {editingQuestion && Object.entries(editingQuestion.choices).map(([key, value]) => (
                <View key={key} style={styles.choiceInputContainer}>
                  <View style={styles.choiceKeyContainer}>
                    <Text style={styles.choiceKeyText}>{key}</Text>
                  </View>
                  <TextInput
                    style={styles.choiceInput}
                    value={value}
                    onChangeText={(text) => setEditingQuestion(prev => {
                      if (!prev) return null;
                      return {
                        ...prev,
                        choices: { ...prev.choices, [key]: text }
                      };
                    })}
                    placeholder={`Choice ${key}`}
                    placeholderTextColor="#9CA3AF"
                    editable={editingQuestion.type !== 'truefalse' || (key === 'A' || key === 'B')}
                  />
                  {editingQuestion.type !== 'checkbox' ? (
                    <TouchableOpacity
                      style={styles.radioButton}
                      onPress={() => setEditingQuestion(prev =>
                        prev ? { ...prev, answer: key } : null
                      )}
                    >
                      <Ionicons
                        name={editingQuestion.answer === key ? "radio-button-on" : "radio-button-off"}
                        size={24}
                        color={editingQuestion.answer === key ? '#6366F1' : '#9CA3AF'}
                      />
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={styles.radioButton}
                      onPress={() => setEditingQuestion(prev => {
                        if (!prev) return null;
                        const currentAnswer = Array.isArray(prev.answer) ? prev.answer : [];
                        const newAnswer = currentAnswer.includes(key)
                          ? currentAnswer.filter(k => k !== key)
                          : [...currentAnswer, key];
                        return { ...prev, answer: newAnswer };
                      })}
                    >
                      <Ionicons
                        name={Array.isArray(editingQuestion.answer) && editingQuestion.answer.includes(key)
                          ? "checkbox"
                          : "square-outline"}
                        size={24}
                        color={Array.isArray(editingQuestion.answer) && editingQuestion.answer.includes(key)
                          ? '#6366F1' : '#9CA3AF'}
                      />
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity 
                style={styles.cancelModalButton} 
                onPress={() => {
                  setShowQuestionModal(false);
                  setEditingQuestion(null);
                }}
              >
                <Text style={styles.cancelModalText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveModalButton} onPress={handleSaveQuestion}>
                <LinearGradient
                  colors={['#6366F1', '#8B5CF6']}
                  style={styles.saveGradient}
                >
                  <Text style={styles.saveModalText}>Save Question</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Modal */}
      <Modal visible={showDeleteModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.deleteModal}>
            <View style={styles.deleteIconContainer}>
              <Ionicons name="warning" size={50} color="#EF4444" />
            </View>
            <Text style={styles.deleteTitle}>Delete Question</Text>
            <Text style={styles.deleteTextContent}>
              Are you sure you want to delete this question? This action cannot be undone.
            </Text>
            <View style={styles.deleteButtons}>
              <TouchableOpacity style={styles.cancelDeleteButton} onPress={() => setShowDeleteModal(false)}>
                <Text style={styles.cancelDeleteText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmDeleteButton} onPress={confirmDeleteQuestion}>
                <Text style={styles.confirmDeleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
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
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
  },
  headerIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  questionCount: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 2,
  },
  quizChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 25,
    marginRight: 10,
    gap: 6,
  },
  quizChipIcon: {
    fontSize: 18,
  },
  quizChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#4B5563',
  },
  selectedQuizChip: {
    backgroundColor: '#6366F1',
  },
  selectedQuizChipText: {
    color: '#FFFFFF',
  },
  timerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  timerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  timerIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  timerTextContainer: {
    flex: 1,
  },
  timerLabel: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  timerValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  configureButton: {
    borderRadius: 15,
    overflow: 'hidden',
  },
  configureGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    gap: 8,
  },
  configureButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  addButton: {
    borderRadius: 25,
    overflow: 'hidden',
  },
  addButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  questionsList: {
    gap: 12,
  },
  questionItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  questionBadge: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  questionNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  typePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  multiplePill: {
    backgroundColor: '#3B82F6',
  },
  truefalsePill: {
    backgroundColor: '#F59E0B',
  },
  checkboxPill: {
    backgroundColor: '#10B981',
  },
  typePillText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  questionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1F2937',
    marginBottom: 12,
  },
  choicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  choicePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    minWidth: '45%',
  },
  correctChoicePill: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderWidth: 1,
    borderColor: '#10B981',
  },
  choiceKey: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4B5563',
  },
  choiceValue: {
    flex: 1,
    fontSize: 14,
    color: '#1F2937',
  },
  correctChoiceText: {
    color: '#10B981',
  },
  questionActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 12,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    gap: 6,
  },
  deletePill: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  actionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6366F1',
  },
  deleteText: {
    color: '#EF4444',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    width: '90%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  questionModal: {
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  modalBody: {
    padding: 20,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    gap: 12,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4B5563',
    marginBottom: 8,
    marginTop: 16,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 10,
  },
  typeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 15,
  },
  selectedType: {
    backgroundColor: '#6366F1',
  },
  typeOptionText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#4B5563',
  },
  selectedTypeText: {
    color: '#FFFFFF',
  },
  questionInput: {
    borderWidth: 1,
    borderColor: '#F3F4F6',
    borderRadius: 15,
    padding: 16,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
    color: '#1F2937',
  },
  choiceInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  choiceKeyContainer: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  choiceKeyText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  choiceInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    borderRadius: 15,
    padding: 12,
    fontSize: 14,
    color: '#1F2937',
  },
  radioButton: {
    padding: 4,
  },
  timerPreview: {
    alignItems: 'center',
    marginBottom: 20,
  },
  timerPreviewText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#6366F1',
    marginTop: 10,
  },
  timerInput: {
    borderWidth: 1,
    borderColor: '#F3F4F6',
    borderRadius: 15,
    padding: 16,
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 20,
    color: '#1F2937',
  },
  presetButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 10,
  },
  presetButton: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 15,
    alignItems: 'center',
  },
  presetButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  cancelModalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 15,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  cancelModalText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4B5563',
  },
  saveModalButton: {
    flex: 1,
    borderRadius: 15,
    overflow: 'hidden',
  },
  saveGradient: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveModalText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  deleteModal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    padding: 24,
    width: '80%',
    maxWidth: 320,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  deleteIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  deleteTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  deleteTextContent: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  deleteButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  cancelDeleteButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 15,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  cancelDeleteText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4B5563',
  },
  confirmDeleteButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 15,
    backgroundColor: '#EF4444',
    alignItems: 'center',
  },
  confirmDeleteText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
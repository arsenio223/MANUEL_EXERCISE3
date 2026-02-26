import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ResultsScreen() {
  const params = useLocalSearchParams();
  const currentScore = parseInt(params.score as string) || 0;
  const total = parseInt(params.total as string) || 0;
  const highestScore = parseInt(params.highestScore as string) || 0;
  const percentage = Math.round((currentScore / total) * 100);

  // Get message based on performance
  const getMessage = () => {
    if (percentage >= 80) return "Excellent!";
    if (percentage >= 60) return "Good job!";
    if (percentage >= 40) return "Not bad!";
    return "Keep practicing!";
  };

  // Check if this is a new record
  const isNewRecord = currentScore > highestScore;

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Animated Trophy for New Record */}
        {isNewRecord && (
          <View style={styles.newRecordContainer}>
            <Ionicons name="trophy" size={60} color="#FFD700" />
            <Text style={styles.newRecordText}>NEW RECORD! 🎉</Text>
          </View>
        )}

        <Text style={styles.title}>Quiz Complete!</Text>
        
        <View style={styles.scoreCard}>
          <Text style={styles.message}>{getMessage()}</Text>
          
          {/* Current Attempt Score */}
          <View style={styles.scoreRow}>
            <View style={styles.scoreIconContainer}>
              <Ionicons name="checkbox" size={24} color="#4CAF50" />
            </View>
            <View style={styles.scoreTextContainer}>
              <Text style={styles.scoreLabel}>Your Score (Current Attempt)</Text>
              <Text style={styles.scoreValue}>
                {currentScore} / {total}
              </Text>
            </View>
          </View>

          {/* Percentage Bar */}
          <View style={styles.percentageContainer}>
            <View style={styles.percentageBar}>
              <View 
                style={[
                  styles.percentageFill, 
                  { width: `${percentage}%` }
                ]} 
              />
            </View>
            <Text style={styles.percentageText}>{percentage}%</Text>
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Highest Score */}
          <View style={styles.scoreRow}>
            <View style={[styles.scoreIconContainer, { backgroundColor: '#FFF3E0' }]}>
              <Ionicons name="trophy-outline" size={24} color="#FFA000" />
            </View>
            <View style={styles.scoreTextContainer}>
              <Text style={styles.scoreLabel}>Highest Score (All Time)</Text>
              <Text style={[styles.highestScoreValue, isNewRecord && styles.newRecordValue]}>
                {highestScore} / {total}
              </Text>
            </View>
          </View>

          {/* Performance Comparison */}
          <View style={styles.comparisonContainer}>
            <Text style={styles.comparisonText}>
              {currentScore > highestScore ? '🏆 You beat your personal best!' :
               currentScore === highestScore ? '✨ You matched your best score!' :
               `📈 Need ${highestScore - currentScore} more to tie your record`}
            </Text>
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => router.push('/quiz')}
          >
            <Ionicons name="refresh" size={20} color="white" />
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.homeButton}
            onPress={() => router.push('/')}
          >
            <Ionicons name="home" size={20} color="white" />
            <Text style={styles.homeButtonText}>Go Home</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  newRecordContainer: {
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: '#FFF9C4',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  newRecordText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFA000',
    marginTop: 5,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 30,
  },
  scoreCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 25,
    width: '100%',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    marginBottom: 30,
  },
  message: {
    fontSize: 24,
    fontWeight: '600',
    color: '#4CAF50',
    textAlign: 'center',
    marginBottom: 25,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  scoreIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  scoreTextContainer: {
    flex: 1,
  },
  scoreLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  scoreValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  highestScoreValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFA000',
  },
  newRecordValue: {
    color: '#4CAF50',
    fontSize: 28,
  },
  percentageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 10,
  },
  percentageBar: {
    flex: 1,
    height: 10,
    backgroundColor: '#E0E0E0',
    borderRadius: 5,
    marginRight: 10,
    overflow: 'hidden',
  },
  percentageFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 5,
  },
  percentageText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    width: 45,
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 15,
  },
  comparisonContainer: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    borderRadius: 12,
    marginTop: 15,
  },
  comparisonText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    fontWeight: '500',
  },
  buttonContainer: {
    width: '100%',
    gap: 10,
  },
  retryButton: {
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  homeButton: {
    backgroundColor: '#07090aff',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  homeButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
});
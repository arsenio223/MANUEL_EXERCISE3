import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import HoverButton from '../../../components/ui/HoverButton';

export default function QuizResultsScreen() {
  const params = useLocalSearchParams();
  const currentScore = parseInt(params.score as string) || 0;
  const total = parseInt(params.total as string) || 0;
  const highestScore = parseInt(params.highestScore as string) || 0;
  const percentage = Math.round((currentScore / total) * 100);
  
  // Check if this is a new record
  const isNewRecord = currentScore > highestScore;
  const previousHighest = isNewRecord ? currentScore : highestScore;
  
  // Animations
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const trophyAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(trophyAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(trophyAnim, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
        { iterations: isNewRecord ? 3 : 0 }
      ),
    ]).start();
  }, []);

  const getMessage = () => {
    if (percentage === 100) return "PERFECT!";
    if (percentage >= 80) return "EXCELLENT";
    if (percentage >= 60) return "GOOD JOB";
    if (percentage >= 40) return "KEEP GOING";
    return "TRY AGAIN";
  };

  const getGradientColors = (): readonly [string, string, ...string[]] => {
    if (percentage >= 80) return ['#00B09B', '#96C93D'];
    if (percentage >= 60) return ['#6366F1', '#8B5CF6'];
    if (percentage >= 40) return ['#F59E0B', '#FBBF24'];
    return ['#EF4444', '#F87171'];
  };

  const trophyRotate = trophyAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '10deg'],
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Main Result Card */}
        <Animated.View 
          style={[
            styles.resultCard,
            {
              transform: [{ scale: scaleAnim }],
              opacity: fadeAnim,
            }
          ]}
        >
          <LinearGradient
            colors={getGradientColors()}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientCard}
          >
            {/* New Record Badge */}
            {isNewRecord && (
              <Animated.View style={[styles.newRecordBadge, { transform: [{ rotate: trophyRotate }] }]}>
                <Ionicons name="trophy" size={24} color="#FFD700" />
                <Text style={styles.newRecordText}>NEW RECORD!</Text>
              </Animated.View>
            )}

            {/* Large Percentage */}
            <Text style={styles.percentage}>{percentage}%</Text>
            
            {/* Current Score */}
            <View style={styles.scoreContainer}>
              <Text style={styles.scoreLabel}>Current Score</Text>
              <Text style={styles.scoreValue}>
                {currentScore}/{total}
              </Text>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Highest Score */}
            <View style={styles.scoreContainer}>
              <Text style={styles.scoreLabel}>Highest Score</Text>
              <Text style={[styles.scoreValue, styles.highestScore]}>
                {previousHighest}/{total}
              </Text>
            </View>

            {/* Message */}
            <Text style={styles.message}>{getMessage()}</Text>

            {/* Decorative Dots */}
            <View style={styles.dotPattern}>
              <View style={styles.dot} />
              <View style={styles.dot} />
              <View style={styles.dot} />
              <View style={styles.dot} />
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <HoverButton
            title="Try Again"
            onPress={() => router.back()}
            variant="primary"
            size="large"
            icon="refresh"
            rounded={true}
            fullWidth={true}
          />

          <HoverButton
            title="Home"
            onPress={() => router.push('/(tabs)')}
            variant="outline"
            size="large"
            icon="home"
            rounded={true}
            fullWidth={true}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  resultCard: {
    width: '100%',
    aspectRatio: 1,
    maxWidth: 400,
    marginBottom: 40,
    borderRadius: 40,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  gradientCard: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  newRecordBadge: {
    position: 'absolute',
    top: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 25,
    gap: 8,
  },
  newRecordText: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  percentage: {
    fontSize: 80,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    marginBottom: 20,
  },
  scoreContainer: {
    alignItems: 'center',
    marginVertical: 8,
  },
  scoreLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  scoreValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  highestScore: {
    fontSize: 36,
    textShadowColor: 'rgba(255,215,0,0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  divider: {
    width: '60%',
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginVertical: 15,
  },
  message: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginTop: 15,
  },
  dotPattern: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: 60,
    height: 60,
    opacity: 0.2,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
    margin: 5,
  },
  buttonContainer: {
    width: '100%',
    maxWidth: 400,
    gap: 12,
  },
});
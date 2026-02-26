import { Stack } from 'expo-router';
import { QuizProvider } from '../context/QuizContext';

export default function RootLayout() {
  return (
    <QuizProvider>
      <Stack>
        <Stack.Screen 
          name="(tabs)" 
          options={{ 
            headerShown: false 
          }} 
        />
        <Stack.Screen 
          name="quiz/[id]" 
          options={{ 
            title: 'Take Quiz',
            headerShown: true,
            headerBackTitle: 'Back',
          }} 
        />
        <Stack.Screen 
          name="quiz/results/[id]" 
          options={{ 
            title: 'Quiz Results',
            headerShown: true,
            headerBackTitle: 'Back',
          }} 
        />
      </Stack>
    </QuizProvider>
  );
}
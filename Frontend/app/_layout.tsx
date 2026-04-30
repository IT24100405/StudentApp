import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { CourseProvider } from '../context/CourseContext';
import { NoteProvider } from '../context/NoteContext';
import { ResourceProvider } from '../context/ResourceContext';
import { TaskProvider } from '../context/TaskContext';
import { ProgressProvider } from '../context/ProgressContext';
import { FeedbackProvider } from '../context/FeedbackContext';

function RootLayoutNav() {
  const { userToken, isLoading } = useAuth();
  const segments = useSegments() as any;
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const first = segments?.[0];
    const inAuthGroup = !first || first === 'register' || first === 'index' || first === '';

    if (!userToken) {
      if (!inAuthGroup) {
        router.replace('/');
      }
    } else {
      if (inAuthGroup) {
        router.replace('/dashboard');
      }
    }
  }, [userToken, isLoading, segments?.join('|')]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fdd34d' }}>
        <ActivityIndicator size="large" color="#2d2f2f" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="register" />
      <Stack.Screen name="dashboard" />
      <Stack.Screen name="courses" />
      <Stack.Screen name="notes" />
      <Stack.Screen name="progress" />
      <Stack.Screen name="resources" />
      <Stack.Screen name="tasks" />
      <Stack.Screen name="feedback" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <CourseProvider>
        <NoteProvider>
          <ResourceProvider>
            <ProgressProvider>
              <FeedbackProvider>
                <TaskProvider>
                  <RootLayoutNav />
                </TaskProvider>
              </FeedbackProvider>
            </ProgressProvider>
          </ResourceProvider>
        </NoteProvider>
      </CourseProvider>
    </AuthProvider>
  );
}

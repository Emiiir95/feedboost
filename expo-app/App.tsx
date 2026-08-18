import React from 'react';
import { Platform, View, ActivityIndicator } from 'react-native';
import { useFonts } from 'expo-font';
import { QueryClientProvider } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';

import { Router } from './src/container/Router';
import { queryClient } from './src/configs/queryClient';

import './src/global.css';
import './src/configs/i18n';

const App = () => {
  const [fontsLoaded] = useFonts({
    Nunito: require('./src/assets/fonts/Nunito-Regular.ttf'),
  });

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F4F9FF' }}>
        <ActivityIndicator size="large" color="#2C3E6B" />
      </View>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <Router />
      <Toast position={Platform.OS === 'web' ? 'bottom' : 'top'} />
    </QueryClientProvider>
  );
};

export default App;

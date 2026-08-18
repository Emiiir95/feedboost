import React from 'react';
import { LinkingOptions, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAuthStore } from '../store/authStore';
import { HomeScreen } from '../screens/HomeScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { ProfileScreen } from '../screens/ProfileScreen';

export type AuthStackParamList = {
  Login: undefined;
};

export type AppStackParamList = {
  Home: undefined;
  Profile: undefined;
};

export enum Pages {
  HOME = 'Home',
  LOGIN = 'Login',
  PROFILE = 'Profile',
}

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<AppStackParamList>();

const authLinking: LinkingOptions<AuthStackParamList> = {
  prefixes: [],
  config: {
    screens: {
      [Pages.LOGIN]: 'login',
    },
  },
};

const appLinking: LinkingOptions<AppStackParamList> = {
  prefixes: [],
  config: {
    screens: {
      [Pages.HOME]: '',
      [Pages.PROFILE]: 'profile',
    },
  },
};

function AuthNavigator() {
  return (
    <NavigationContainer linking={authLinking}>
      <AuthStack.Navigator screenOptions={{ headerShown: false }}>
        <AuthStack.Screen name={Pages.LOGIN} component={LoginScreen} />
      </AuthStack.Navigator>
    </NavigationContainer>
  );
}

function AppNavigator() {
  return (
    <NavigationContainer linking={appLinking}>
      <AppStack.Navigator screenOptions={{ headerShown: false }}>
        <AppStack.Screen name={Pages.HOME} component={HomeScreen} />
        <AppStack.Screen name={Pages.PROFILE} component={ProfileScreen} />
      </AppStack.Navigator>
    </NavigationContainer>
  );
}

export function Router() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return isAuthenticated ? <AppNavigator /> : <AuthNavigator />;
}

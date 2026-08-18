import React from 'react';
import { View, KeyboardAvoidingView, Platform } from 'react-native';
import { withUniwind } from 'uniwind';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { Text } from '@/components/ui/text';
import { LoginForm } from '@/components/organisms/forms/LoginForm';
import { WebLoginLayout } from '@/components/templates/WebLoginLayout';

const StyledSafeAreaView = withUniwind(SafeAreaView);

export const LoginScreen = () => {
  const { t } = useTranslation();

  return (
    <WebLoginLayout>
      <KeyboardAvoidingView
        className="flex-1 bg-background"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <StyledSafeAreaView className="flex-1">
          <View className="px-5 pt-2">
            <Text variant="h3" className="text-primary">
              {t('login.title')}
            </Text>
          </View>

          <View className="flex-1 justify-center px-8">
            <LoginForm />
          </View>
        </StyledSafeAreaView>
      </KeyboardAvoidingView>
    </WebLoginLayout>
  );
};

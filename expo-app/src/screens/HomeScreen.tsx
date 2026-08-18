import React from 'react';
import { View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { withUniwind } from 'uniwind';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { LogOut, User } from 'lucide-react-native';

import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { AppStackParamList, Pages } from '../container/Router';
import { useAuthStore } from '../store/authStore';

const StyledSafeAreaView = withUniwind(SafeAreaView);

type PageProps = NativeStackScreenProps<AppStackParamList, 'Home'>;

export const HomeScreen = ({ navigation }: PageProps) => {
  const { t } = useTranslation();
  const logout = useAuthStore((state) => state.logout);

  return (
    <StyledSafeAreaView className="flex-1 bg-background">
      <View className="flex-1 justify-center items-center px-8">
        <Text variant="h1" className="text-primary mb-2">
          {t('home.title')}
        </Text>
        <Text className="text-lg text-muted mb-12">
          {t('home.subtitle')}
        </Text>

        <Text className="text-xl text-accent mb-8">
          {t('home.welcome')}
        </Text>

        <View className="gap-4 w-full max-w-xs">
          <Button
            size="lg"
            onPress={() => navigation.navigate(Pages.PROFILE)}
            className="rounded-2xl"
          >
            <User size={20} color="#FFFFFF" />
            <Text className="text-white text-base font-medium">
              {t('home.profile')}
            </Text>
          </Button>

          <Button
            variant="destructive"
            size="lg"
            onPress={logout}
            className="rounded-2xl"
          >
            <LogOut size={20} color="#FFFFFF" />
            <Text className="text-white text-base font-medium">
              {t('home.logout')}
            </Text>
          </Button>
        </View>
      </View>
    </StyledSafeAreaView>
  );
};

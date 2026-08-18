import React from 'react';
import { View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { withUniwind } from 'uniwind';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, LogOut } from 'lucide-react-native';

import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { AppStackParamList } from '../container/Router';
import { useAuthStore } from '../store/authStore';

const StyledSafeAreaView = withUniwind(SafeAreaView);

type PageProps = NativeStackScreenProps<AppStackParamList, 'Profile'>;

export const ProfileScreen = ({ navigation }: PageProps) => {
  const { t } = useTranslation();
  const logout = useAuthStore((state) => state.logout);

  return (
    <StyledSafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="flex-row items-center px-5 pt-2">
        <Button variant="ghost" size="icon" onPress={() => navigation.goBack()}>
          <ChevronLeft size={28} color="#2C3E6B" />
        </Button>
        <Text variant="h3" className="text-primary ml-2">
          {t('profile.title')}
        </Text>
      </View>

      {/* Content */}
      <View className="flex-1 px-6 pt-8">
        <Card>
          <CardHeader>
            <CardTitle>{t('profile.infoTitle')}</CardTitle>
            <CardDescription>{t('profile.infoDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            <View className="gap-3">
              <View className="flex-row justify-between">
                <Text className="text-muted">{t('profile.role')}</Text>
                <Text className="font-medium">{t('profile.roleValue')}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-muted">{t('profile.status')}</Text>
                <Text className="text-accent font-medium">{t('profile.statusValue')}</Text>
              </View>
            </View>
          </CardContent>
        </Card>

        <View className="mt-8">
          <Button variant="destructive" size="lg" onPress={logout} className="rounded-2xl">
            <LogOut size={20} color="#FFFFFF" />
            <Text className="text-white text-base font-medium">
              {t('profile.logout')}
            </Text>
          </Button>
        </View>
      </View>
    </StyledSafeAreaView>
  );
};

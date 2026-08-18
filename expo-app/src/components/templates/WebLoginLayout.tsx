import React, { ReactNode } from 'react';
import { Platform, View } from 'react-native';

import { Text } from '@/components/ui/text';

interface WebLoginLayoutProps {
  children: ReactNode;
}

export const WebLoginLayout = ({ children }: WebLoginLayoutProps) => {
  if (Platform.OS !== 'web') {
    return <>{children}</>;
  }

  return (
    <View className="flex-1 flex-row min-h-screen">
      {/* Left - Form */}
      <View className="flex-1 justify-center items-center px-8">
        <View className="w-full max-w-sm">{children}</View>
      </View>

      {/* Right - Image panel */}
      <View className="flex-1 bg-primary justify-center items-center">
        <View className="items-center gap-4">
          <View className="w-20 h-20 rounded-2xl bg-white/20 justify-center items-center">
            <Text className="text-4xl text-white font-bold">F</Text>
          </View>
          <Text className="text-2xl text-white font-bold">Feedboost</Text>
          <Text className="text-white/70 text-base">Bienvenue sur la plateforme</Text>
        </View>
      </View>
    </View>
  );
};

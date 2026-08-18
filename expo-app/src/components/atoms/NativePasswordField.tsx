import React, { useState } from 'react';
import { View, Pressable } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';

import { Input } from '@/components/ui/input';
import type { NativeFieldComponentProps } from '@/components/nuclei/SnowNativeForm/types';

export function NativePasswordField({
  value,
  onChange,
  onBlur,
  placeholder,
  disabled,
  error,
}: NativeFieldComponentProps) {
  const [secure, setSecure] = useState(true);

  return (
    <View className="relative">
      <Input
        value={(value as string) ?? ''}
        onChangeText={(text: string) => onChange(text)}
        onBlur={onBlur}
        editable={!disabled}
        placeholder={placeholder}
        error={error}
        secureTextEntry={secure}
        autoCapitalize="none"
        autoCorrect={false}
        className="pr-12"
      />
      <Pressable
        onPress={() => setSecure((s) => !s)}
        className="absolute right-4 top-0 bottom-0 justify-center"
        hitSlop={8}
      >
        {secure ? (
          <EyeOff size={18} color="#8E99A4" />
        ) : (
          <Eye size={18} color="#8E99A4" />
        )}
      </Pressable>
    </View>
  );
}

import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';

import type { SnowNativeFormProps, NativeFieldComponentProps } from './types';
import { inferFieldType, buildDefaults } from './zodUtils';
import { getFieldRenderer } from './componentMapping';

function SnowNativeForm<TSchema extends z.ZodObject<z.ZodRawShape>, TResponse = unknown>({
  schema,
  overrides = {},
  defaultValues: providedDefaults,
  fetchDefaultValues,
  onSubmit,
  onSuccess,
  onSubmitError,
  submitLabel,
}: SnowNativeFormProps<TSchema, TResponse>) {
  const { t } = useTranslation();
  const [isFetching, setIsFetching] = useState(!!fetchDefaultValues);

  const shape = schema.shape as Record<string, z.ZodTypeAny>;
  const defaults = { ...buildDefaults(shape), ...providedDefaults };

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: defaults as Record<string, unknown>,
  });

  useEffect(() => {
    if (!fetchDefaultValues) return;
    let cancelled = false;
    fetchDefaultValues().then((values) => {
      if (cancelled) return;
      form.reset(values as Record<string, unknown>);
      setIsFetching(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const setManualFormErrors = (errors: Record<string, string> | null) => {
    if (!errors) {
      form.clearErrors();
      return;
    }
    for (const [key, message] of Object.entries(errors)) {
      form.setError(key, { type: 'manual', message });
    }
  };

  const handleFormSubmit = form.handleSubmit(async (values) => {
    const transformed = { ...values };
    for (const [key, override] of Object.entries(overrides)) {
      if (override?.emptyAsNull && transformed[key] === '') {
        transformed[key] = null;
      }
    }
    try {
      const response = await onSubmit(transformed as z.infer<TSchema>);
      onSuccess?.(response);
    } catch (error) {
      onSubmitError?.(setManualFormErrors, error);
    }
  });

  const isSubmitting = form.formState.isSubmitting;
  const isDisabled = isFetching || isSubmitting;

  if (isFetching) {
    return (
      <View className="items-center py-8">
        <ActivityIndicator color="#2C3E6B" />
      </View>
    );
  }

  return (
    <View className="gap-5">
      {Object.entries(shape).map(([key, zodField]) => {
        const override = overrides[key];

        if (override?.hidden) return null;

        const fieldType = override?.type ?? inferFieldType(zodField);
        const label = override?.label ?? t(`input.${key}`);
        const FieldRenderer = override?.render ?? getFieldRenderer(fieldType);

        return (
          <Controller
            key={key}
            control={form.control}
            name={key}
            render={({ field, fieldState }) => {
              const fieldProps: NativeFieldComponentProps = {
                name: key,
                value: field.value,
                onChange: field.onChange,
                onBlur: field.onBlur,
                placeholder: override?.placeholder,
                disabled: isDisabled || override?.disabled,
                error: !!fieldState.error,
                componentProps: override?.componentProps,
              };

              return (
                <View className="gap-1.5">
                  <Text className="text-sm text-primary ml-1">{label}</Text>

                  {FieldRenderer ? (
                    FieldRenderer(fieldProps)
                  ) : (
                    <Text className="text-xs text-destructive ml-1">
                      Unknown field type: {fieldType}
                    </Text>
                  )}

                  {fieldState.error?.message ? (
                    <Text className="text-xs text-destructive ml-1">
                      {fieldState.error.message}
                    </Text>
                  ) : null}
                </View>
              );
            }}
          />
        );
      })}

      <Button
        size="lg"
        onPress={handleFormSubmit}
        disabled={isDisabled}
        className="rounded-2xl"
      >
        {isSubmitting ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text className="text-white text-base font-medium">
            {submitLabel ?? t('common.submit')}
          </Text>
        )}
      </Button>
    </View>
  );
}

export { SnowNativeForm };

'use client';

import * as ProgressPrimitive from '@radix-ui/react-progress';
import * as React from 'react';

import { cn } from '@/utils/common';

function Progress({ className, value, ...props }: React.ComponentProps<typeof ProgressPrimitive.Root>) {
  const isOver = (value || 0) > 100;
  const displayValue = isOver ? 100 + Math.min((value || 0) - 100, 100) : Math.max(0, Math.min(100, value || 0));
  const gradientStop = isOver ? (100 / displayValue) * 100 : 100;

  const indicatorStyle = isOver
    ? {
        background: `linear-gradient(to right, rgb(34 197 94) 0%, rgb(34 197 94) ${gradientStop}%, rgb(245 158 11) ${gradientStop}%, rgb(245 158 11) 100%)`,
      }
    : undefined;

  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={cn('bg-slate-200 relative h-2 w-full overflow-hidden rounded-full', className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn('h-full w-full flex-1 transition-all', !isOver && 'bg-green-500')}
        style={{
          transform: `translateX(-${100 - displayValue}%)`,
          ...indicatorStyle,
        }}
      />
    </ProgressPrimitive.Root>
  );
}

export { Progress };

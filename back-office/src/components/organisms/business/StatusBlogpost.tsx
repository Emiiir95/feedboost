import { t } from 'i18next';
import { Circle } from 'lucide-react';

import { BlogpostStatus } from '@/api/definitions';
import { Badge } from '@/components/shadcn/badge';
import { cn } from '@/utils/common';

interface StatusBlogpostProps {
  status?: BlogpostStatus;
}

export function StatusBlogpost({ status }: StatusBlogpostProps) {
  return (
    <Badge variant="outline">
      <Circle
        className={cn(
          'text-white ',
          status === BlogpostStatus.ACTIVE && 'fill-green-500',
          status === BlogpostStatus.DRAFT && 'fill-amber-500',
          status === BlogpostStatus.ARCHIVED && 'fill-gray-500'
        )}
      />
      <span className="text-sm hidden md:block">
        {status === BlogpostStatus.ACTIVE && t('blogpost.status.active')}
        {status === BlogpostStatus.DRAFT && t('blogpost.status.draft')}
        {status === BlogpostStatus.ARCHIVED && t('blogpost.status.archived')}
      </span>
    </Badge>
  );
}

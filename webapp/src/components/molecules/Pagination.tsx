import { useTranslation } from 'next-i18next';
import { cn } from '@/lib/utils';
import { Button } from '@/components/shadcn/button';

export interface PaginationProps {
  page?: number;
  totalPages?: number;
  className?: string;
  onPageChange?: (page: number) => void;
}

export const Pagination = ({ page = 1, totalPages = 1, className, onPageChange }: PaginationProps) => {
  const { t } = useTranslation();

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages && newPage !== page) {
      onPageChange?.(newPage);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  if (totalPages <= 1) return null;

  return (
    <div className={cn('flex items-center justify-center gap-2', className)}>
      <Button variant="outline" size="sm" onClick={() => handlePageChange(page - 1)} disabled={page === 1}>
        {t('pagination.previous')}
      </Button>

      <div className="flex items-center gap-1">
        {Array.from({ length: totalPages }).map((_, i) => {
          const p = i + 1;
          const isActive = p === page;

          return (
            <Button
              key={p}
              variant={isActive ? 'default' : 'ghost'}
              size="sm"
              onClick={() => handlePageChange(p)}
              className={cn('w-9 h-9', isActive && 'pointer-events-none')}
            >
              {p}
            </Button>
          );
        })}
      </div>

      <Button variant="outline" size="sm" onClick={() => handlePageChange(page + 1)} disabled={page === totalPages}>
        {t('pagination.next')}
      </Button>
    </div>
  );
};

import { ReactNode } from 'react';

import { SideView } from '../organisms/scaffolding/SideView';
import { TopBar } from '../organisms/scaffolding/TopBar';

import { cn } from '@/utils/common';

type DashboardPageLayoutProps = {
  children: ReactNode;
  title: string | undefined;
  topActions?: ReactNode[] | null;
  backTo?: string;
  backToLabel?: string;
  sideView?: ReactNode;
  sideViewTitle?: string;
  sideViewSize?: 'sm' | 'md';
  onCloseSideView?: () => void;
  className?: string;
};

export const DashboardPageLayout = ({
  children,
  title,
  topActions,
  backTo,
  backToLabel,
  sideView,
  sideViewTitle,
  sideViewSize = 'sm',
  onCloseSideView,
  className,
}: DashboardPageLayoutProps) => {
  return (
    <div className="flex flex-1">
      <div className={cn('flex-1 flex-col rounded-xl bg-white')}>
        <TopBar actions={topActions} title={title} backTo={backTo} backToLabel={backToLabel} />
        <div className={cn('flex flex-1 flex-col px-10 py-4', className)}>{children}</div>
      </div>
      {sideView && (
        <SideView onClose={() => onCloseSideView?.()} title={sideViewTitle} size={sideViewSize}>
          {sideView}
        </SideView>
      )}
    </div>
  );
};

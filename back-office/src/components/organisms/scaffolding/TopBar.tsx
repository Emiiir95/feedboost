import { ArrowLeft } from 'lucide-react';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { Button } from '@/components/shadcn/button';
import { Separator } from '@/components/shadcn/separator';
import { SidebarTrigger } from '@/components/shadcn/sidebar';

interface TopBarProps {
  actions?: ReactNode[] | null;
  title?: string;
  backTo?: string;
  backToLabel?: string;
}

export const TopBar = ({ actions = [], title, backTo, backToLabel }: TopBarProps) => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleBack = () => {
    if (backTo) {
      navigate(backTo, { replace: true });
    } else {
      navigate(-1);
    }
  };

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
      <div className="flex items-center gap-2">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
      </div>
      <div className="flex flex-1 items-center gap-3">
        {backTo && (
          <Button variant="ghost" size="sm" onClick={handleBack} className="gap-1.5 -ml-1">
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">{backToLabel ?? t('common.goBack')}</span>
          </Button>
        )}
        {title && (
          <div className="flex items-center gap-2">
            {backTo && <Separator orientation="vertical" className="h-4" />}
            <h1 className="text-xl font-semibold tracking-tight border-l-2 border-primary pl-3">{title}</h1>
          </div>
        )}
      </div>
      {actions && actions.length > 0 && (
        <div className="ml-auto flex items-center gap-2">
          {actions.map((action, index) => (
            <div key={`action-${index}`}>{action}</div>
          ))}
        </div>
      )}
    </header>
  );
};

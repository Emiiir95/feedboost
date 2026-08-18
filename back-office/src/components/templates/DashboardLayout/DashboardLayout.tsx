import { ReactNode, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { getMenu } from './menu';

import { AppSidebar } from '@/components/organisms/scaffolding/AppSidebar';
import { NavUser } from '@/components/organisms/scaffolding/NavUser';
import { SidebarInset, SidebarProvider } from '@/components/shadcn/sidebar';
import { appVersion } from '@/configs/config';
import { useAuthContext } from '@/contexts/AuthContext';

interface DashboardLayoutProps {
  children: ReactNode;
}

export const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const { clearUser, user } = useAuthContext();
  const { t } = useTranslation();

  const handleOnLogout = () => {
    clearUser();
  };

  const menu = useMemo(() => getMenu(t, user?.role), [t, user?.role]);

  return (
    <SidebarProvider>
      <AppSidebar
        appTitle={t('app.name')}
        version={appVersion}
        menu={menu}
        bottomElement={user ? <NavUser email={user.email} onLogout={handleOnLogout} /> : null}
      />
      <SidebarInset className="flex flex-1 flex-col bg-[var(--sidebar)] p-2">
        <div className="flex flex-1 flex-col rounded-l-2xl rounded-r-xl border bg-background overflow-hidden">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
};

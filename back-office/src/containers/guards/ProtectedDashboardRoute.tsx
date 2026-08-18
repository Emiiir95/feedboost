import { Navigate, Outlet } from 'react-router-dom';

import { TopLoadingBar } from '@/components/atoms/TopLoadingBar';
import { DashboardLayout } from '@/components/templates/DashboardLayout';
import { useAuthContext } from '@/contexts/AuthContext';

type ProtectedDashboardRouteProps = {
  authorizedRoles: string[];
  noLayout?: boolean;
};

export const ProtectedDashboardRoute: React.FC<ProtectedDashboardRouteProps> = ({
  authorizedRoles,
  noLayout = false,
}) => {
  const { isReady, user, clearUser } = useAuthContext();

  if (!isReady) {
    return <TopLoadingBar />;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (!authorizedRoles.includes(user.role)) {
    clearUser();
    return <Navigate to="/login?notAuthorized" />;
  }

  return noLayout ? (
    <Outlet />
  ) : (
    <DashboardLayout>
      <Outlet />
    </DashboardLayout>
  );
};

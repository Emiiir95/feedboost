import { Routes, Route, Navigate } from 'react-router-dom';

import { ProtectedDashboardRoute } from '../guards/ProtectedDashboardRoute';
import { PublicRoute } from '../guards/PublicRoute';
import { AdminListPage } from '../pages/administration/AdminListPage';
import { UserListPage } from '../pages/administration/UserListPage';
import { AuthPage } from '../pages/public/AuthPage';
import { RegisterInvitationPage } from '../pages/public/RegisterInvitationPage';
import { BlogpostListPage } from '../pages/shared/BlogpostListPage';
import { MediaLibraryPage } from '../pages/shared/MediaLibraryPage';
import { PageEditorPage } from '../pages/shared/PageEditorPage/PageEditorPage';
import { WebSiteSettingsPage } from '../pages/shared/WebSiteSettingsPage';

import { UserRole } from '@/configs/constants';

export const Router = () => {
  return (
    <Routes>
      <Route element={<PublicRoute redirectIfLogged />}>
        <Route path="/login" element={<AuthPage />} />
      </Route>

      {/* Public routes without redirect */}
      <Route element={<PublicRoute />}>
        <Route path="/register-invitation" element={<RegisterInvitationPage />} />
      </Route>

      {/* Admin-only routes */}
      <Route element={<ProtectedDashboardRoute authorizedRoles={[UserRole.ADMIN]} />}>
        <Route path="/admin" element={<AdminListPage />} />
        <Route path="/user" element={<UserListPage />} />
        <Route path="/website-settings" element={<WebSiteSettingsPage />} />
      </Route>

      {/* Admin + Editor routes */}
      <Route element={<ProtectedDashboardRoute authorizedRoles={[UserRole.ADMIN, UserRole.EDITOR]} />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Navigate to="/blogpost" replace />} />
        <Route path="/page-editor" element={<PageEditorPage />} />
        <Route path="/blogpost" element={<BlogpostListPage />} />
        <Route path="/media-library" element={<MediaLibraryPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

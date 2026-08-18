import { Outlet } from 'react-router-dom';
import { Sidebar } from '../sidebar/Sidebar';
import { Toaster } from '../ui/Toaster';

export function AppLayout() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ flex: '1 1 auto', minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Outlet />
      </main>
      <Toaster />
    </div>
  );
}

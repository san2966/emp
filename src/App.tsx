import React from 'react';
import { useAuth } from './hooks/useAuth';
import { useRealtimeSync } from './hooks/useRealtimeSync';
import { HomePage } from './components/HomePage';
import { DirectorLayout } from './components/director/DirectorLayout';
import { HRLayout } from './components/hr/HRLayout';
import { AccountsLayout } from './components/accounts/AccountsLayout';
import { EmployeeLayout } from './components/employee/EmployeeLayout';
import { AdminLayout } from './components/admin/AdminLayout';
import { ITHeadLayout } from './components/ithead/ITHeadLayout';

function App() {
  const { user } = useAuth();
  useRealtimeSync(); // Initialize real-time sync

  if (!user) {
    return <HomePage />;
  }

  switch (user.role) {
    case 'director':
      return <DirectorLayout />;
    case 'hr':
      return <HRLayout />;
    case 'accounts':
      return <AccountsLayout />;
    case 'employee':
      return <EmployeeLayout />;
    case 'admin':
      return <AdminLayout />;
    case 'ithead':
      return <ITHeadLayout />;
    default:
      return <HomePage />;
  }
}

export default App;
import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Users, 
  FileText, 
  CreditCard, 
  Bell, 
  Calendar, 
  BarChart3, 
  Settings 
} from 'lucide-react';
import { Header } from '../Header';
import { EmployeeDashboard } from './EmployeeDashboard';
import { EmployeeTaskManager } from './EmployeeTaskManager';
import { ContactsPage } from './ContactsPage';
import { RequirementsPage } from './RequirementsPage';
import { PaymentsPage } from './PaymentsPage';
import { NoticePage } from './NoticePage';
import { LeaveManager } from './LeaveManager';
import { ReportsPage } from './ReportsPage';
import { EmployeeSettings } from './EmployeeSettings';

export const EmployeeLayout: React.FC = () => {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const menuItems = [
    {
      label: 'Dashboard',
      onClick: () => setCurrentPage('dashboard'),
      icon: <LayoutDashboard className="w-4 h-4" />
    },
    {
      label: 'Task Manager',
      onClick: () => setCurrentPage('tasks'),
      icon: <CheckSquare className="w-4 h-4" />
    },
    {
      label: 'Contacts',
      onClick: () => setCurrentPage('contacts'),
      icon: <Users className="w-4 h-4" />
    },
    {
      label: 'Requirements',
      onClick: () => setCurrentPage('requirements'),
      icon: <FileText className="w-4 h-4" />
    },
    {
      label: 'Payments',
      onClick: () => setCurrentPage('payments'),
      icon: <CreditCard className="w-4 h-4" />
    },
    {
      label: 'Notice',
      onClick: () => setCurrentPage('notice'),
      icon: <Bell className="w-4 h-4" />
    },
    {
      label: 'Leave Manager',
      onClick: () => setCurrentPage('leave'),
      icon: <Calendar className="w-4 h-4" />
    },
    {
      label: 'Reports',
      onClick: () => setCurrentPage('reports'),
      icon: <BarChart3 className="w-4 h-4" />
    },
    {
      label: 'Settings',
      onClick: () => setCurrentPage('settings'),
      icon: <Settings className="w-4 h-4" />
    }
  ];

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <EmployeeDashboard />;
      case 'tasks':
        return <EmployeeTaskManager />;
      case 'contacts':
        return <ContactsPage />;
      case 'requirements':
        return <RequirementsPage />;
      case 'payments':
        return <PaymentsPage />;
      case 'notice':
        return <NoticePage />;
      case 'leave':
        return <LeaveManager />;
      case 'reports':
        return <ReportsPage />;
      case 'settings':
        return <EmployeeSettings />;
      default:
        return <EmployeeDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Employee Portal" menuItems={menuItems} />
      {renderPage()}
    </div>
  );
};
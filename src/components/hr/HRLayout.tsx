import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  UserPlus, 
  Users, 
  Settings 
} from 'lucide-react';
import { Header } from '../Header';
import { HRDashboard } from './HRDashboard';
import { EmployeeAdd } from './EmployeeAdd';
import { ManageEmployee } from './ManageEmployee';
import { HRSettings } from './HRSettings';

export const HRLayout: React.FC = () => {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const menuItems = [
    {
      label: 'Dashboard',
      onClick: () => setCurrentPage('dashboard'),
      icon: <LayoutDashboard className="w-4 h-4" />
    },
    {
      label: 'Employee Add',
      onClick: () => setCurrentPage('employee-add'),
      icon: <UserPlus className="w-4 h-4" />
    },
    {
      label: 'Manage Employee',
      onClick: () => setCurrentPage('manage-employee'),
      icon: <Users className="w-4 h-4" />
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
        return <HRDashboard onEmployeeClick={() => setCurrentPage('manage-employee')} />;
      case 'employee-add':
        return <EmployeeAdd onSuccess={() => setCurrentPage('dashboard')} />;
      case 'manage-employee':
        return <ManageEmployee />;
      case 'settings':
        return <HRSettings />;
      default:
        return <HRDashboard onEmployeeClick={() => setCurrentPage('manage-employee')} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="HR Portal" menuItems={menuItems} />
      {renderPage()}
    </div>
  );
};
import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Bell, 
  FileText, 
  Package, 
  Settings 
} from 'lucide-react';
import { Header } from '../Header';
import { DirectorDashboard } from './DirectorDashboard';
import { TaskManager } from './TaskManager';
import { NoticeAnnouncements } from './NoticeAnnouncements';
import { Requirements } from './Requirements';
import { ProductManager } from './ProductManager';
import { SettingsPage } from './SettingsPage';

export const DirectorLayout: React.FC = () => {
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
      label: 'Notice/Announcements',
      onClick: () => setCurrentPage('notices'),
      icon: <Bell className="w-4 h-4" />
    },
    {
      label: 'Requirements',
      onClick: () => setCurrentPage('requirements'),
      icon: <FileText className="w-4 h-4" />
    },
    {
      label: 'Product Manager',
      onClick: () => setCurrentPage('products'),
      icon: <Package className="w-4 h-4" />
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
        return <DirectorDashboard />;
      case 'tasks':
        return <TaskManager />;
      case 'notices':
        return <NoticeAnnouncements />;
      case 'requirements':
        return <Requirements />;
      case 'products':
        return <ProductManager />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DirectorDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Director Portal" menuItems={menuItems} />
      {renderPage()}
    </div>
  );
};
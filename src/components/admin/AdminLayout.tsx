import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  CreditCard, 
  CheckSquare, 
  Users, 
  UserCheck, 
  ArrowUpDown, 
  Package, 
  Car, 
  Settings 
} from 'lucide-react';
import { Header } from '../Header';
import { AdminDashboard } from './AdminDashboard';
import { AdminPayments } from './AdminPayments';
import { AdminTasks } from './AdminTasks';
import { VisitorManagement } from './VisitorManagement';
import { UserManagement } from './UserManagement';
import { InwardOutward } from './InwardOutward';
import { AssetManagement } from './AssetManagement';
import { VehicleManagement } from './VehicleManagement';
import { AdminSettings } from './AdminSettings';

export const AdminLayout: React.FC = () => {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const menuItems = [
    {
      label: 'Dashboard',
      onClick: () => setCurrentPage('dashboard'),
      icon: <LayoutDashboard className="w-4 h-4" />
    },
    {
      label: 'Payments',
      onClick: () => setCurrentPage('payments'),
      icon: <CreditCard className="w-4 h-4" />
    },
    {
      label: 'Tasks',
      onClick: () => setCurrentPage('tasks'),
      icon: <CheckSquare className="w-4 h-4" />
    },
    {
      label: 'Visitor Report',
      onClick: () => setCurrentPage('visitors'),
      icon: <UserCheck className="w-4 h-4" />
    },
    {
      label: 'User Management',
      onClick: () => setCurrentPage('users'),
      icon: <Users className="w-4 h-4" />
    },
    {
      label: 'Inward/Outward',
      onClick: () => setCurrentPage('inward-outward'),
      icon: <ArrowUpDown className="w-4 h-4" />
    },
    {
      label: 'Asset Management',
      onClick: () => setCurrentPage('assets'),
      icon: <Package className="w-4 h-4" />
    },
    {
      label: 'Vehicle Management',
      onClick: () => setCurrentPage('vehicles'),
      icon: <Car className="w-4 h-4" />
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
        return <AdminDashboard />;
      case 'payments':
        return <AdminPayments />;
      case 'tasks':
        return <AdminTasks />;
      case 'visitors':
        return <VisitorManagement />;
      case 'users':
        return <UserManagement />;
      case 'inward-outward':
        return <InwardOutward />;
      case 'assets':
        return <AssetManagement />;
      case 'vehicles':
        return <VehicleManagement />;
      case 'settings':
        return <AdminSettings />;
      default:
        return <AdminDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Admin Portal" menuItems={menuItems} />
      {renderPage()}
    </div>
  );
};
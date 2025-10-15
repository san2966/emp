import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  Lock, 
  Network, 
  Phone, 
  Settings,
  LogOut
} from 'lucide-react';
import { Header } from '../Header';
import { ITHeadDashboard } from './ITHeadDashboard';
import { ITAssetManagement } from './ITAssetManagement';
import { PasswordManagement } from './PasswordManagement';
import { NetworkManagement } from './NetworkManagement';
import { TelephoneManagement } from './TelephoneManagement';
import { ITHeadSettings } from './ITHeadSettings';
import { useAuth } from '../../hooks/useAuth';

export const ITHeadLayout: React.FC = () => {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const { logout } = useAuth();

  const menuItems = [
    {
      label: 'Dashboard',
      onClick: () => setCurrentPage('dashboard'),
      icon: <LayoutDashboard className="w-4 h-4" />
    },
    {
      label: 'Asset Management',
      onClick: () => setCurrentPage('assets'),
      icon: <Package className="w-4 h-4" />
    },
    {
      label: 'Password Management',
      onClick: () => setCurrentPage('passwords'),
      icon: <Lock className="w-4 h-4" />
    },
    {
      label: 'Network Management',
      onClick: () => setCurrentPage('network'),
      icon: <Network className="w-4 h-4" />
    },
    {
      label: 'Telephone/Intercom Management',
      onClick: () => setCurrentPage('telephone'),
      icon: <Phone className="w-4 h-4" />
    },
    {
      label: 'Settings',
      onClick: () => setCurrentPage('settings'),
      icon: <Settings className="w-4 h-4" />
    },
    {
      label: 'Logout',
      onClick: logout,
      icon: <LogOut className="w-4 h-4" />
    }
  ];

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <ITHeadDashboard />;
      case 'assets':
        return <ITAssetManagement />;
      case 'passwords':
        return <PasswordManagement />;
      case 'network':
        return <NetworkManagement />;
      case 'telephone':
        return <TelephoneManagement />;
      case 'settings':
        return <ITHeadSettings />;
      default:
        return <ITHeadDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="IT Head Portal" menuItems={menuItems} />
      {renderPage()}
    </div>
  );
};
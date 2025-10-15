import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Receipt, 
  Settings 
} from 'lucide-react';
import { Header } from '../Header';
import { AccountsDashboard } from './AccountsDashboard';
import { VouchersPage } from './VouchersPage';
import { AccountsSettings } from './AccountsSettings';

export const AccountsLayout: React.FC = () => {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const menuItems = [
    {
      label: 'Dashboard',
      onClick: () => setCurrentPage('dashboard'),
      icon: <LayoutDashboard className="w-4 h-4" />
    },
    {
      label: 'Vouchers',
      onClick: () => setCurrentPage('vouchers'),
      icon: <Receipt className="w-4 h-4" />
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
        return <AccountsDashboard />;
      case 'vouchers':
        return <VouchersPage />;
      case 'settings':
        return <AccountsSettings />;
      default:
        return <AccountsDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Accounts Portal" menuItems={menuItems} />
      {renderPage()}
    </div>
  );
};
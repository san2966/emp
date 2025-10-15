import React, { useState } from 'react';
import { Shield, Users, Calculator, User, Settings, Monitor } from 'lucide-react';
import { LoginForm } from './LoginForm';

export const HomePage: React.FC = () => {
  const [selectedLogin, setSelectedLogin] = useState<string | null>(null);

  const loginOptions = [
    {
      id: 'director',
      title: 'Director Login',
      icon: Shield,
      color: 'bg-blue-600',
      description: 'Access director dashboard and management tools'
    },
    {
      id: 'hr',
      title: 'HR Login',
      icon: Users,
      color: 'bg-green-600',
      description: 'Manage employees and HR operations'
    },
    {
      id: 'accounts',
      title: 'Accounts Login',
      icon: Calculator,
      color: 'bg-purple-600',
      description: 'Handle financial transactions and reports'
    },
    {
      id: 'employee',
      title: 'Employee Login',
      icon: User,
      color: 'bg-orange-600',
      description: 'Access employee portal and services'
    },
    {
      id: 'admin',
      title: 'Admin Login',
      icon: Settings,
      color: 'bg-red-600',
      description: 'System administration and configuration'
    },
    {
      id: 'ithead',
      title: 'IT Head Login',
      icon: Monitor,
      color: 'bg-indigo-600',
      description: 'IT infrastructure and technical management'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-center">
            <div className="text-center">
              <img 
                src="/LOGO-VMCC-1.png"
                alt="VMCC India Logo" 
                className="h-16 w-auto mx-auto mb-2"
              />
              <h1 className="text-2xl font-bold text-gray-800">Spenca Global</h1>
              <p className="text-gray-600">Employee Portal</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            Welcome to Spenca Global
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Select your login type to access your personalized dashboard and tools.
            Each portal is designed to meet your specific role requirements.
          </p>
        </div>

        {/* Login Options Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {loginOptions.map((option) => {
            const IconComponent = option.icon;
            return (
              <div
                key={option.id}
                className="group cursor-pointer transform transition-all duration-300 hover:scale-105"
                onClick={() => setSelectedLogin(option.id)}
              >
                <div className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 p-8 text-center border border-gray-100">
                  <div className={`w-16 h-16 ${option.color} rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <IconComponent className="w-8 h-8 text-white" />
                  </div>
                  
                  <h3 className="text-xl font-semibold text-gray-800 mb-3">
                    {option.title}
                  </h3>
                  
                  <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                    {option.description}
                  </p>
                  
                  <button className={`w-full py-2.5 px-4 ${option.color} text-white rounded-lg font-medium hover:opacity-90 transition-opacity duration-200 text-sm`}>
                    Access Portal
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Features Section */}
        <div className="mt-20">
          <h3 className="text-2xl font-bold text-gray-800 text-center mb-12">
            Portal Features
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Shield className="w-6 h-6 text-blue-600" />
              </div>
              <h4 className="text-lg font-semibold text-gray-800 mb-2">Secure Access</h4>
              <p className="text-gray-600">Role-based authentication ensures secure access to relevant information</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <h4 className="text-lg font-semibold text-gray-800 mb-2">Comprehensive Management</h4>
              <p className="text-gray-600">Complete employee lifecycle management and organizational tools</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Monitor className="w-6 h-6 text-purple-600" />
              </div>
              <h4 className="text-lg font-semibold text-gray-800 mb-2">Real-time Updates</h4>
              <p className="text-gray-600">Live notifications and real-time data synchronization across all portals</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8 mt-20">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="mb-2">&copy; 2025 Spenca Global. All rights reserved.</p>
          <p className="text-gray-400">Empowering organizations through innovative solutions</p>
        </div>
      </footer>

      {/* Login Modal */}
      {selectedLogin && (
        <LoginForm
          title={loginOptions.find(opt => opt.id === selectedLogin)?.title || 'Login'}
          onClose={() => setSelectedLogin(null)}
        />
      )}
    </div>
  );
};
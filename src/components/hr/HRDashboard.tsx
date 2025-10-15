import React, { useState, useEffect } from 'react';
import { Users, User, RefreshCw } from 'lucide-react';
import { useSupabaseData } from '../../hooks/useSupabaseData';
import { useRealtimeSync } from '../../hooks/useRealtimeSync';

interface HRDashboardProps {
  onEmployeeClick: () => void;
}

interface Employee {
  id: string;
  employee_name: string;
  username: string;
  designation: string;
  email: string;
  phone: string;
  photo?: string;
  created_at: string;
}

export const HRDashboard: React.FC<HRDashboardProps> = ({ onEmployeeClick }) => {
  const { triggerRefresh } = useRealtimeSync();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { getEmployees } = useSupabaseData();

  useEffect(() => {
    loadEmployees();

    // Set up real-time listeners
    const handleEmployeesUpdate = () => loadEmployees();
    const handleGeneralRefresh = () => refreshData();

    window.addEventListener('employees_updated', handleEmployeesUpdate);
    window.addEventListener('supabase_refresh', handleGeneralRefresh);

    // Auto-refresh every 10 seconds
    const interval = setInterval(() => {
      refreshData();
    }, 10000);

    return () => {
      window.removeEventListener('employees_updated', handleEmployeesUpdate);
      window.removeEventListener('supabase_refresh', handleGeneralRefresh);
      clearInterval(interval);
    };
  }, []);

  const loadEmployees = async () => {
    try {
      const data = await getEmployees();
      if (data) {
        setEmployees(data);
      }
    } catch (error) {
      console.error('Error loading employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshData = async () => {
    setRefreshing(true);
    await loadEmployees();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6">
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
                <p className="text-gray-600 mt-4">Loading employees...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">Employee Dashboard</h2>
                  <p className="text-gray-600 mt-1">Manage and view all employees</p>
                </div>
              </div>
              <button
                onClick={refreshData}
                disabled={refreshing}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
              </button>
            </div>
          </div>

          <div className="p-6">
            {employees.length === 0 ? (
              <div className="text-center py-12">
                <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-800 mb-2">No Employees Yet</h3>
                <p className="text-gray-600 mb-6">Start by adding your first employee</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Employee Name</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Username</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Designation</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Email ID</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Phone Number</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map((employee) => (
                      <tr 
                        key={employee.id} 
                        className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                        onClick={onEmployeeClick}
                      >
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center overflow-hidden">
                              {employee.photo ? (
                                <img 
                                  src={employee.photo} 
                                  alt={employee.employee_name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="text-blue-600 font-medium text-sm">
                                  {employee.employee_name.split(' ').map(n => n[0]).join('').toUpperCase()}
                                </span>
                              )}
                            </div>
                            <span className="font-medium text-gray-800">{employee.employee_name}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-gray-600">{employee.username}</td>
                        <td className="py-4 px-4 text-gray-600">{employee.designation}</td>
                        <td className="py-4 px-4 text-gray-600">{employee.email}</td>
                        <td className="py-4 px-4 text-gray-600">{employee.phone}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {employees.length > 0 && (
              <div className="mt-6 text-center">
                <p className="text-sm text-gray-600">
                  Total Employees: <span className="font-medium">{employees.length}</span>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
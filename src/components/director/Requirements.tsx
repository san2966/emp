import React from 'react';
import { FileText, Clock, CheckCircle, XCircle } from 'lucide-react';
import { useData } from '../../hooks/useData';

export const Requirements: React.FC = () => {
  const { requirements, employees } = useData();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getEmployeeName = (employeeId: string) => {
    const employee = employees.find(emp => emp.id === employeeId);
    return employee ? employee.employeeName : 'Unknown Employee';
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800">Requirements</h2>
            <p className="text-gray-600 mt-2">Review and manage employee requirements</p>
          </div>

          <div className="p-6">
            {requirements.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-800 mb-2">No Requirements Yet</h3>
                <p className="text-gray-600">Employee requirements will appear here when submitted</p>
              </div>
            ) : (
              <div className="space-y-4">
                {requirements
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .map(requirement => (
                    <div key={requirement.id} className="border border-gray-200 rounded-lg p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <FileText className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-800">{requirement.title}</h3>
                            <p className="text-sm text-gray-600">
                              By {getEmployeeName(requirement.employeeId)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          {getStatusIcon(requirement.status)}
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(requirement.status)}`}>
                            {requirement.status.toUpperCase()}
                          </span>
                        </div>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-4 mb-4">
                        <p className="text-sm text-gray-800">{requirement.description}</p>
                      </div>

                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>Submitted: {new Date(requirement.createdAt).toLocaleString()}</span>
                        
                        {requirement.status === 'pending' && (
                          <div className="flex space-x-2">
                            <button className="px-3 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700 transition-colors">
                              Approve
                            </button>
                            <button className="px-3 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700 transition-colors">
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
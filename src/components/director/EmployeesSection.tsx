import React from 'react';
import { useData } from '../../hooks/useData';

export const EmployeesSection: React.FC = () => {
  const { employees } = useData();

  return (
    <div className="space-y-3">
      {employees.length === 0 ? (
        <p className="text-gray-500 text-sm text-center py-4">No employees added yet</p>
      ) : (
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {employees.map(employee => (
            <div key={employee.id} className="p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                  <span className="text-indigo-600 font-medium text-xs">
                    {employee.employeeName.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </span>
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-800 text-sm">{employee.employeeName}</h4>
                  <p className="text-xs text-gray-600">{employee.designation}</p>
                  <p className="text-xs text-gray-500">{employee.email}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {employees.length > 0 && (
        <div className="text-center">
          <p className="text-sm text-gray-600">
            Total Employees: <span className="font-medium">{employees.length}</span>
          </p>
        </div>
      )}
    </div>
  );
};
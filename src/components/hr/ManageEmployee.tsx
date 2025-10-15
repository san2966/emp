import React, { useState, useEffect } from 'react';
import { Edit, Trash2, User } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Modal } from '../Modal';

interface Employee {
  id: string;
  employee_name: string;
  username: string;
  designation: string;
  email: string;
  phone: string;
  address: string;
  photo?: string;
  education: any;
  experience: any;
  office_details: any;
  created_at: string;
}

export const ManageEmployee: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteReason, setDeleteReason] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setEmployees(data);
      }
    } catch (error) {
      console.error('Error loading employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (selectedEmployee && deleteReason.trim()) {
      try {
        const { error } = await supabase
          .from('employees')
          .delete()
          .eq('id', selectedEmployee.id);

        if (!error) {
          await loadEmployees();
          setShowDeleteModal(false);
          setSelectedEmployee(null);
          setDeleteReason('');
          alert('Employee deleted successfully!');
        } else {
          console.error('Error deleting employee:', error);
          alert('Error deleting employee. Please try again.');
        }
      } catch (error) {
        console.error('Error deleting employee:', error);
        alert('Error deleting employee. Please try again.');
      }
    }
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
            <h2 className="text-2xl font-bold text-gray-800">Manage Employees</h2>
            <p className="text-gray-600 mt-2">View and manage all employee records</p>
          </div>

          <div className="p-6">
            {employees.length === 0 ? (
              <div className="text-center py-12">
                <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-800 mb-2">No Employees Yet</h3>
                <p className="text-gray-600">Add employees to see them here</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {employees.map((employee) => (
                  <div key={employee.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow">
                    {/* Employee Photo */}
                    <div className="flex justify-center mb-4">
                      <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center overflow-hidden">
                        {employee.photo ? (
                          <img 
                            src={employee.photo} 
                            alt={employee.employee_name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User className="w-10 h-10 text-gray-400" />
                        )}
                      </div>
                    </div>

                    {/* Employee Details */}
                    <div className="text-center space-y-2">
                      <h3 className="font-semibold text-gray-800 text-lg">{employee.employee_name}</h3>
                      <div className="space-y-1 text-sm text-gray-600">
                        <p><span className="font-medium">Username:</span> {employee.username}</p>
                        <p><span className="font-medium">Designation:</span> {employee.designation}</p>
                        <p><span className="font-medium">Phone:</span> {employee.phone}</p>
                        <p><span className="font-medium">Degree:</span> {employee.education?.degreeName || 'N/A'}</p>
                        <p><span className="font-medium">Specialization:</span> {employee.education?.specialization || 'N/A'}</p>
                        <p><span className="font-medium">Email:</span> {employee.email}</p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-center space-x-2 mt-6">
                      <button
                        onClick={() => {
                          // Edit functionality would go here
                          console.log('Edit employee:', employee.id);
                        }}
                        className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-1"
                      >
                        <Edit className="w-4 h-4" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => {
                          setSelectedEmployee(employee);
                          setShowDeleteModal(true);
                        }}
                        className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-1"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Delete</span>
                      </button>
                    </div>

                    {/* Employee ID Badge */}
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                      <div className="text-center">
                        <p className="text-xs text-gray-500 mb-1">Employee ID</p>
                        <p className="font-mono text-sm font-medium text-gray-800">EMP-{employee.id.slice(-6).toUpperCase()}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setSelectedEmployee(null);
          setDeleteReason('');
        }}
        title="Delete Employee"
      >
        <div className="p-6">
          <div className="mb-4">
            <p className="text-gray-700 mb-2">
              Are you sure you want to delete <strong>{selectedEmployee?.employee_name}</strong>?
            </p>
            <p className="text-sm text-red-600">This action cannot be undone.</p>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reason for Deletion *
            </label>
            <textarea
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              rows={3}
              placeholder="Please provide a reason for deleting this employee..."
              required
            />
          </div>

          <div className="flex space-x-3">
            <button
              onClick={() => {
                setShowDeleteModal(false);
                setSelectedEmployee(null);
                setDeleteReason('');
              }}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={!deleteReason.trim()}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Delete Employee
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
import React, { useState } from 'react';
import { Plus, User, Edit, Trash2, Upload } from 'lucide-react';
import { Modal } from '../Modal';

interface AdminEmployee {
  id: string;
  employeeName: string;
  designation: string;
  phoneNumber: string;
  alternateNumber?: string;
  address: string;
  photo?: string;
  createdAt: string;
}

export const UserManagement: React.FC = () => {
  const [employees, setEmployees] = useState<AdminEmployee[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<AdminEmployee | null>(null);
  const [editingEmployee, setEditingEmployee] = useState<AdminEmployee | null>(null);
  const [formData, setFormData] = useState({
    employeeName: '',
    designation: '',
    phoneNumber: '',
    alternateNumber: '',
    address: '',
    photo: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.employeeName || !formData.designation || !formData.phoneNumber || !formData.address) return;

    if (editingEmployee) {
      const updatedEmployees = employees.map(emp => 
        emp.id === editingEmployee.id 
          ? { ...emp, ...formData }
          : emp
      );
      setEmployees(updatedEmployees);
      localStorage.setItem('admin_employees', JSON.stringify(updatedEmployees));
      setEditingEmployee(null);
    } else {
      const employee: AdminEmployee = {
        id: Date.now().toString(),
        ...formData,
        createdAt: new Date().toISOString()
      };

      const updatedEmployees = [employee, ...employees];
      setEmployees(updatedEmployees);
      localStorage.setItem('admin_employees', JSON.stringify(updatedEmployees));
    }

    setFormData({
      employeeName: '',
      designation: '',
      phoneNumber: '',
      alternateNumber: '',
      address: '',
      photo: ''
    });
    setShowAddModal(false);
  };

  const handleEdit = (employee: AdminEmployee) => {
    setFormData({
      employeeName: employee.employeeName,
      designation: employee.designation,
      phoneNumber: employee.phoneNumber,
      alternateNumber: employee.alternateNumber || '',
      address: employee.address,
      photo: employee.photo || ''
    });
    setEditingEmployee(employee);
    setShowAddModal(true);
  };

  const handleDelete = () => {
    if (selectedEmployee) {
      const updatedEmployees = employees.filter(emp => emp.id !== selectedEmployee.id);
      setEmployees(updatedEmployees);
      localStorage.setItem('admin_employees', JSON.stringify(updatedEmployees));
      setShowDeleteModal(false);
      setSelectedEmployee(null);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, photo: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">User Management</h2>
                <p className="text-gray-600 mt-2">Manage employee profiles and information</p>
              </div>
              <button
                onClick={() => setShowAddModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Employee</span>
              </button>
            </div>
          </div>

          <div className="p-6">
            {employees.length === 0 ? (
              <div className="text-center py-12">
                <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-800 mb-2">No Employees Yet</h3>
                <p className="text-gray-600 mb-6">Start by adding your first employee</p>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Add Employee
                </button>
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
                            alt={employee.employeeName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User className="w-10 h-10 text-gray-400" />
                        )}
                      </div>
                    </div>

                    {/* Employee Details */}
                    <div className="text-center space-y-2 mb-4">
                      <h3 className="font-semibold text-gray-800 text-lg">{employee.employeeName}</h3>
                      <p className="text-sm text-gray-600">{employee.designation}</p>
                      <p className="text-sm text-gray-600">{employee.phoneNumber}</p>
                    </div>

                    {/* Office ID Format */}
                    <div className="bg-gray-50 rounded-lg p-3 mb-4 border-2 border-dashed border-gray-200">
                      <div className="text-center">
                        <p className="text-xs text-gray-500 mb-1">Employee ID</p>
                        <p className="font-mono text-sm font-medium text-gray-800">EMP-{employee.id.slice(-6).toUpperCase()}</p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-center space-x-2">
                      <button
                        onClick={() => handleEdit(employee)}
                        className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-1"
                      >
                        <Edit className="w-4 h-4" />
                        <span>Modify</span>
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
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add/Edit Employee Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setEditingEmployee(null);
          setFormData({
            employeeName: '',
            designation: '',
            phoneNumber: '',
            alternateNumber: '',
            address: '',
            photo: ''
          });
        }}
        title={editingEmployee ? 'Edit Employee' : 'Add Employee'}
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Employee Name *
            </label>
            <input
              type="text"
              value={formData.employeeName}
              onChange={(e) => setFormData({ ...formData, employeeName: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Designation *
            </label>
            <input
              type="text"
              value={formData.designation}
              onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number *
              </label>
              <input
                type="tel"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Alternate Number (Optional)
              </label>
              <input
                type="tel"
                value={formData.alternateNumber}
                onChange={(e) => setFormData({ ...formData, alternateNumber: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Address *
            </label>
            <textarea
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload a Photo (Optional)
            </label>
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center overflow-hidden">
                {formData.photo ? (
                  <img src={formData.photo} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-8 h-8 text-gray-400" />
                )}
              </div>
              <label className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2">
                <Upload className="w-4 h-4" />
                <span>Upload Photo</span>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handlePhotoUpload}
                  className="hidden" 
                />
              </label>
            </div>
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => {
                setShowAddModal(false);
                setEditingEmployee(null);
                setFormData({
                  employeeName: '',
                  designation: '',
                  phoneNumber: '',
                  alternateNumber: '',
                  address: '',
                  photo: ''
                });
              }}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {editingEmployee ? 'Update' : 'Save'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setSelectedEmployee(null);
        }}
        title="Delete Employee"
      >
        <div className="p-6">
          <p className="text-gray-700 mb-4">
            Are you sure you want to delete <strong>{selectedEmployee?.employeeName}</strong>?
          </p>
          <p className="text-sm text-red-600 mb-6">This action cannot be undone.</p>

          <div className="flex space-x-3">
            <button
              onClick={() => {
                setShowDeleteModal(false);
                setSelectedEmployee(null);
              }}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Delete Employee
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
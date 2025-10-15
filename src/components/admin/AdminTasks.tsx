import React, { useState, useEffect } from 'react';
import { Plus, CheckSquare, Clock, User } from 'lucide-react';
import { Modal } from '../Modal';

interface AdminTask {
  id: string;
  employeeId: string;
  employeeName: string;
  subject: string;
  description: string;
  status: 'in-progress' | 'completed' | 'failed';
  assignedAt: string;
  completedAt?: string;
}

interface Employee {
  id: string;
  employeeName: string;
  designation: string;
}

export const AdminTasks: React.FC = () => {
  const [tasks, setTasks] = useState<AdminTask[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    employeeId: '',
    subject: '',
    description: ''
  });

  useEffect(() => {
    // Load employees from User Management
    const storedEmployees = localStorage.getItem('admin_employees');
    if (storedEmployees) {
      setEmployees(JSON.parse(storedEmployees));
    }

    // Load tasks
    const storedTasks = localStorage.getItem('admin_tasks');
    if (storedTasks) {
      const tasksData = JSON.parse(storedTasks);
      const tasksWithNames = tasksData.map((task: any) => {
        const employee = JSON.parse(storedEmployees || '[]').find((emp: any) => emp.id === task.employeeId);
        return {
          ...task,
          employeeName: employee ? employee.employeeName : 'Unknown Employee'
        };
      });
      setTasks(tasksWithNames);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.employeeId || !formData.subject || !formData.description) return;

    const employee = employees.find(emp => emp.id === formData.employeeId);
    const task: AdminTask = {
      id: Date.now().toString(),
      employeeId: formData.employeeId,
      employeeName: employee?.employeeName || 'Unknown Employee',
      subject: formData.subject,
      description: formData.description,
      status: 'in-progress',
      assignedAt: new Date().toISOString()
    };

    const updatedTasks = [task, ...tasks];
    setTasks(updatedTasks);
    localStorage.setItem('admin_tasks', JSON.stringify(updatedTasks));

    setFormData({ employeeId: '', subject: '', description: '' });
    setShowAddModal(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckSquare className="w-5 h-5 text-green-600" />;
      case 'failed':
        return <CheckSquare className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Tasks</h2>
                <p className="text-gray-600 mt-2">Assign and manage tasks for employees</p>
              </div>
              <button
                onClick={() => setShowAddModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Task</span>
              </button>
            </div>
          </div>

          <div className="p-6">
            {tasks.length === 0 ? (
              <div className="text-center py-12">
                <CheckSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-800 mb-2">No Tasks Yet</h3>
                <p className="text-gray-600 mb-6">Start by assigning your first task</p>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Add Task
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {tasks
                  .sort((a, b) => new Date(b.assignedAt).getTime() - new Date(a.assignedAt).getTime())
                  .map((task) => (
                    <div key={task.id} className="border border-gray-200 rounded-lg p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          {getStatusIcon(task.status)}
                          <div>
                            <h3 className="font-semibold text-gray-800">{task.subject}</h3>
                            <p className="text-sm text-gray-600">Assigned to: {task.employeeName}</p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                            {task.status.replace('-', ' ').toUpperCase()}
                          </span>
                        </div>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-4 mb-4">
                        <p className="text-sm text-gray-800">{task.description}</p>
                      </div>

                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>Assigned: {new Date(task.assignedAt).toLocaleString()}</span>
                        {task.completedAt && (
                          <span>Completed: {new Date(task.completedAt).toLocaleString()}</span>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Task Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setFormData({ employeeId: '', subject: '', description: '' });
        }}
        title="Add New Task"
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Employee *
            </label>
            <select
              value={formData.employeeId}
              onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="">Choose an employee...</option>
              {employees.map(employee => (
                <option key={employee.id} value={employee.id}>
                  {employee.employeeName} - {employee.designation}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Subject *
            </label>
            <input
              type="text"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter task subject"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={4}
              placeholder="Enter task description"
              required
            />
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => {
                setShowAddModal(false);
                setFormData({ employeeId: '', subject: '', description: '' });
              }}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Save
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
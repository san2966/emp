import React, { useState, useEffect } from 'react';
import { Plus, BarChart3, Calendar } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import { Modal } from '../Modal';

interface Report {
  id: string;
  reportDate: string;
  officeDepartment: string;
  task: string;
  status: 'completed' | 'pending';
  description: string;
  additionalInfo?: string;
  createdAt: string;
}

export const ReportsPage: React.FC = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    date: '',
    officeDepartment: '',
    task: '',
    status: 'completed' as 'completed' | 'pending',
    description: '',
    additionalInfo: ''
  });

  useEffect(() => {
    if (user) {
      loadReports();
    }
  }, [user]);

  const loadReports = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('reports')
      .select('*')
      .eq('employee_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setReports(data.map(report => ({
        id: report.id,
        reportDate: report.report_date,
        officeDepartment: report.office_department,
        task: report.task,
        status: report.status as 'completed' | 'pending',
        description: report.description,
        additionalInfo: report.additional_info,
        createdAt: report.created_at
      })));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    if (!formData.date || !formData.officeDepartment || !formData.task || !formData.description) return;

    const { error } = await supabase
      .from('reports')
      .insert({
        employee_id: user.id,
        report_date: formData.date,
        office_department: formData.officeDepartment,
        task: formData.task,
        status: formData.status,
        description: formData.description,
        additional_info: formData.additionalInfo || null
      });

    if (!error) {
      await loadReports();
      setFormData({
        date: '',
        officeDepartment: '',
        task: '',
        status: 'completed',
        description: '',
        additionalInfo: ''
      });
      setShowAddModal(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Reports</h2>
                <p className="text-gray-600 mt-2">Submit and track your daily work reports</p>
              </div>
              <button
                onClick={() => setShowAddModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Report</span>
              </button>
            </div>
          </div>

          <div className="p-6">
            {reports.length === 0 ? (
              <div className="text-center py-12">
                <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-800 mb-2">No Reports Yet</h3>
                <p className="text-gray-600 mb-6">Start by adding your first daily report</p>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Add Report
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Office/Department</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Task</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Description</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Additional Info</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.map((report) => (
                      <tr key={report.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-4 px-4 text-gray-800">
                          {new Date(report.reportDate).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-4 text-gray-800">{report.officeDepartment}</td>
                        <td className="py-4 px-4 text-gray-800">{report.task}</td>
                        <td className="py-4 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                            {report.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-gray-800 max-w-xs truncate">{report.description}</td>
                        <td className="py-4 px-4 text-gray-600 max-w-xs truncate">
                          {report.additionalInfo || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Report Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setFormData({
            date: '',
            officeDepartment: '',
            task: '',
            status: 'completed',
            description: '',
            additionalInfo: ''
          });
        }}
        title="Add Report"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date *
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Office/Department *
              </label>
              <input
                type="text"
                value={formData.officeDepartment}
                onChange={(e) => setFormData({ ...formData, officeDepartment: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Task *
            </label>
            <input
              type="text"
              value={formData.task}
              onChange={(e) => setFormData({ ...formData, task: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status *
            </label>
            <div className="flex space-x-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.status === 'completed'}
                  onChange={(e) => setFormData({ ...formData, status: e.target.checked ? 'completed' : 'pending' })}
                  className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                />
                <span className="ml-2 text-sm text-gray-700">Completed</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.status === 'pending'}
                  onChange={(e) => setFormData({ ...formData, status: e.target.checked ? 'pending' : 'completed' })}
                  className="w-4 h-4 text-yellow-600 rounded focus:ring-yellow-500"
                />
                <span className="ml-2 text-sm text-gray-700">Pending</span>
              </label>
            </div>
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
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Info (Optional)
            </label>
            <textarea
              value={formData.additionalInfo}
              onChange={(e) => setFormData({ ...formData, additionalInfo: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
            />
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => {
                setShowAddModal(false);
                setFormData({
                  date: '',
                  officeDepartment: '',
                  task: '',
                  status: 'completed',
                  description: '',
                  additionalInfo: ''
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
              Save
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
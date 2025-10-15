import React, { useState, useEffect } from 'react';
import { Plus, FileText, Clock, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useSupabaseData } from '../../hooks/useSupabaseData';
import { Requirement } from '../../types';
import { Modal } from '../Modal';

export const RequirementsPage: React.FC = () => {
  const { user } = useAuth();
  const { getRequirements, addRequirement } = useSupabaseData();
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    whyNeed: '',
    link: '',
    expectedCost: ''
  });

  useEffect(() => {
    if (user) {
      loadRequirements();

      // Set up real-time listeners
      const handleRequirementsUpdate = () => loadRequirements();
      const handleGeneralRefresh = () => loadRequirements();

      window.addEventListener('requirements_updated', handleRequirementsUpdate);
      window.addEventListener('supabase_refresh', handleGeneralRefresh);

      // Auto-refresh every 15 seconds
      const interval = setInterval(() => {
        loadRequirements();
      }, 15000);

      return () => {
        clearInterval(interval);
        window.removeEventListener('requirements_updated', handleRequirementsUpdate);
        window.removeEventListener('supabase_refresh', handleGeneralRefresh);
      };
    }
  }, [user]);

  const loadRequirements = async () => {
    if (!user) return;
    try {
      const data = await getRequirements(user.id);
      if (data) {
        setRequirements(data.map((req: any) => ({
          id: req.id,
          employeeId: req.employee_id,
          title: req.title,
          description: req.description,
          status: req.status as 'pending' | 'approved' | 'rejected',
          createdAt: req.created_at
        })));
      }
    } catch (error) {
      console.error('Error loading requirements:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    if (!formData.title.trim() || !formData.description.trim() || !formData.whyNeed.trim()) {
      return;
    }

    try {
      const requirementData = {
        employeeId: user.id,
        title: formData.title,
        description: formData.description,
        whyNeed: formData.whyNeed,
        link: formData.link,
        expectedCost: formData.expectedCost ? parseFloat(formData.expectedCost) : null
      };

      await addRequirement(requirementData);
      await loadRequirements();
      setFormData({
        title: '',
        description: '',
        whyNeed: '',
        link: '',
        expectedCost: ''
      });
      setShowAddModal(false);
    } catch (error) {
      console.error('Error saving requirement:', error);
      alert('Failed to save requirement. Please try again.');
    }
  };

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

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Requirements</h2>
                <p className="text-gray-600 mt-2">Submit and track your requirement requests</p>
              </div>
              <button
                onClick={() => setShowAddModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Requirement</span>
              </button>
            </div>
          </div>

          <div className="p-6">
            {requirements.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-800 mb-2">No Requirements Yet</h3>
                <p className="text-gray-600 mb-6">Submit your first requirement request</p>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Add Requirement
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {requirements.map(requirement => (
                  <div key={requirement.id} className="border border-gray-200 rounded-lg p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <FileText className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-800">{requirement.title}</h3>
                          <p className="text-sm text-gray-600">
                            Submitted on {new Date(requirement.createdAt).toLocaleDateString()}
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

                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="whitespace-pre-wrap text-sm text-gray-800">
                        {requirement.description}
                      </div>
                    </div>

                    <div className="mt-4 text-xs text-gray-500">
                      <span>Request ID: REQ-{requirement.id.slice(-6).toUpperCase()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Requirement Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setFormData({
            title: '',
            description: '',
            whyNeed: '',
            link: '',
            expectedCost: ''
          });
        }}
        title="Add New Requirement"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter requirement title"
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
              placeholder="Describe your requirement in detail"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Why You Need This *
            </label>
            <textarea
              value={formData.whyNeed}
              onChange={(e) => setFormData({ ...formData, whyNeed: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              placeholder="Explain the business justification for this requirement"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Link (Optional)
              </label>
              <input
                type="url"
                value={formData.link}
                onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="https://example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Expected Cost (Optional)
              </label>
              <input
                type="number"
                value={formData.expectedCost}
                onChange={(e) => setFormData({ ...formData, expectedCost: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter amount in ₹"
                min="0"
              />
            </div>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={() => {
                setShowAddModal(false);
                setFormData({
                  title: '',
                  description: '',
                  whyNeed: '',
                  link: '',
                  expectedCost: ''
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
              Generate
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
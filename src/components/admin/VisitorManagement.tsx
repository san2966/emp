import React, { useState, useEffect } from 'react';
import { Plus, UserCheck, Phone, Building2, Search, Calendar, CreditCard as Edit, Trash2, RefreshCw } from 'lucide-react';
import { Modal } from '../Modal';
import { useSupabaseData } from '../../hooks/useSupabaseData';
import { useRealtimeSync } from '../../hooks/useRealtimeSync';

interface Visitor {
  id: string;
  visitorName: string;
  mobileNumber: string;
  organization: string;
  whomToMeet: string;
  purposeOfMeet: string;
  purposeDescription?: string;
  date: string;
  createdAt: string;
}

export const VisitorManagement: React.FC = () => {
  const { getVisitors, addVisitor, updateVisitor, deleteVisitor } = useSupabaseData();
  const { triggerRefresh } = useRealtimeSync();
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showModifyModal, setShowModifyModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedVisitors, setSelectedVisitors] = useState<string[]>([]);
  const [modifyingVisitor, setModifyingVisitor] = useState<Visitor | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [formData, setFormData] = useState({
    visitorName: '',
    mobileNumber: '',
    organization: '',
    whomToMeet: '',
    purposeOfMeet: '',
    purposeDescription: ''
  });

  useEffect(() => {
    loadVisitors();

    // Set up real-time listeners
    const handleVisitorsUpdate = () => loadVisitors();
    const handleGeneralRefresh = () => refreshData();

    window.addEventListener('visitors_updated', handleVisitorsUpdate);
    window.addEventListener('supabase_refresh', handleGeneralRefresh);

    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      refreshData();
    }, 30000);

    return () => {
      window.removeEventListener('visitors_updated', handleVisitorsUpdate);
      window.removeEventListener('supabase_refresh', handleGeneralRefresh);
      clearInterval(interval);
    };
  }, []);

  const loadVisitors = async () => {
    try {
      const data = await getVisitors();
      if (data) {
        const mappedVisitors = data.map((visitor: any) => ({
          id: visitor.id,
          visitorName: visitor.visitor_name,
          mobileNumber: visitor.mobile_number,
          organization: visitor.organization,
          whomToMeet: visitor.whom_to_meet,
          purposeOfMeet: visitor.purpose_of_meet,
          purposeDescription: visitor.purpose_description,
          date: visitor.visit_date,
          createdAt: visitor.created_at
        }));
        setVisitors(mappedVisitors);
      }
    } catch (error) {
      console.error('Error loading visitors:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshData = async () => {
    setRefreshing(true);
    await loadVisitors();
    setRefreshing(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.visitorName || !formData.mobileNumber || !formData.organization || 
        !formData.whomToMeet || !formData.purposeOfMeet) return;

    try {
      if (modifyingVisitor) {
        // Update existing visitor
        await updateVisitor(modifyingVisitor.id, {
          ...formData,
          date: new Date().toISOString().split('T')[0]
        });
        setShowModifyModal(false);
        setModifyingVisitor(null);
      } else {
        // Add new visitor
        await addVisitor({
          ...formData,
          date: new Date().toISOString().split('T')[0]
        });
        setShowAddModal(false);
      }

      await loadVisitors();
      triggerRefresh('visitors');
      
      setFormData({
        visitorName: '',
        mobileNumber: '',
        organization: '',
        whomToMeet: '',
        purposeOfMeet: '',
        purposeDescription: ''
      });
      setCurrentStep(1);
    } catch (error) {
      console.error('Error submitting visitor:', error);
      alert('Failed to save visitor. Please try again.');
    }
  };

  const handleNext = () => {
    if (formData.visitorName && formData.mobileNumber && formData.organization) {
      setCurrentStep(2);
    }
  };

  const handleSelectAll = () => {
    if (selectedVisitors.length === filteredVisitors.length) {
      setSelectedVisitors([]);
    } else {
      setSelectedVisitors(filteredVisitors.map(visitor => visitor.id));
    }
  };

  const handleSelectVisitor = (visitorId: string) => {
    if (selectedVisitors.includes(visitorId)) {
      setSelectedVisitors(selectedVisitors.filter(id => id !== visitorId));
    } else {
      setSelectedVisitors([...selectedVisitors, visitorId]);
    }
  };

  const handleModifySelected = () => {
    if (selectedVisitors.length === 1) {
      const visitor = visitors.find(v => v.id === selectedVisitors[0]);
      if (visitor) {
        setFormData({
          visitorName: visitor.visitorName,
          mobileNumber: visitor.mobileNumber,
          organization: visitor.organization,
          whomToMeet: visitor.whomToMeet,
          purposeOfMeet: visitor.purposeOfMeet,
          purposeDescription: visitor.purposeDescription || ''
        });
        setModifyingVisitor(visitor);
        setShowModifyModal(true);
      }
    }
  };

  const handleDeleteSelected = async () => {
    try {
      await Promise.all(selectedVisitors.map(id => deleteVisitor(id)));
      await loadVisitors();
      setSelectedVisitors([]);
      triggerRefresh('visitors');
    } catch (error) {
      console.error('Error deleting visitors:', error);
      alert('Failed to delete visitors. Please try again.');
    }
  };

  const filteredVisitors = visitors.filter(visitor => {
    const matchesSearch = visitor.visitorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         visitor.mobileNumber.includes(searchTerm);
    const matchesDate = !dateFilter || visitor.date === dateFilter;
    return matchesSearch && matchesDate;
  });

  const purposeOptions = [
    'Meeting',
    'Presentation',
    'VIP',
    'Business Related',
    'Other'
  ];

  if (loading) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6">
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-600 mt-4">Loading visitors...</p>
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
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Visitor Management</h2>
                <p className="text-gray-600 mt-2">Track and manage office visitors</p>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={refreshData}
                  disabled={refreshing}
                  className="flex items-center space-x-2 px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-colors"
                >
                  <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                  <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
                </button>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Visitor</span>
                </button>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="p-6 border-b border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by visitor name or mobile..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="relative">
                <Calendar className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          <div className="p-6">
            {filteredVisitors.length === 0 ? (
              <div className="text-center py-12">
                <UserCheck className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-800 mb-2">
                  {visitors.length === 0 ? 'No Visitors Yet' : 'No Visitors Found'}
                </h3>
                <p className="text-gray-600 mb-6">
                  {visitors.length === 0 
                    ? 'Start by adding your first visitor' 
                    : 'Try adjusting your search or date filter'}
                </p>
                {visitors.length === 0 && (
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Add Visitor
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Bulk Actions */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={selectedVisitors.length === filteredVisitors.length && filteredVisitors.length > 0}
                        onChange={handleSelectAll}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">Select All</span>
                    </label>
                    {selectedVisitors.length > 0 && (
                      <span className="text-sm text-gray-600">
                        {selectedVisitors.length} selected
                      </span>
                    )}
                  </div>

                  {selectedVisitors.length > 0 && (
                    <div className="flex space-x-2">
                      {selectedVisitors.length === 1 && (
                        <button
                          onClick={handleModifySelected}
                          className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-1"
                        >
                          <Edit className="w-4 h-4" />
                          <span>Modify</span>
                        </button>
                      )}
                      <button
                        onClick={handleDeleteSelected}
                        className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-1"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Delete</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Visitors List */}
                <div className="max-h-96 overflow-y-auto border border-gray-200 rounded-lg">
                  <table className="w-full">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700 w-12">
                          <input
                            type="checkbox"
                            checked={selectedVisitors.length === filteredVisitors.length && filteredVisitors.length > 0}
                            onChange={handleSelectAll}
                            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                          />
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Visitor Name</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Mobile Number</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Whom to Meet</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Purpose of Meet</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Organization</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredVisitors.map((visitor) => (
                        <tr 
                          key={visitor.id} 
                          className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                            selectedVisitors.includes(visitor.id) ? 'bg-blue-50' : ''
                          }`}
                        >
                          <td className="py-4 px-4">
                            <input
                              type="checkbox"
                              checked={selectedVisitors.includes(visitor.id)}
                              onChange={() => handleSelectVisitor(visitor.id)}
                              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                            />
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <UserCheck className="w-4 h-4 text-blue-600" />
                              </div>
                              <span className="font-medium text-gray-800">{visitor.visitorName}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-gray-600">{visitor.mobileNumber}</td>
                          <td className="py-4 px-4 text-gray-600">{visitor.whomToMeet}</td>
                          <td className="py-4 px-4">
                            <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-medium">
                              {visitor.purposeOfMeet}
                            </span>
                            {visitor.purposeDescription && (
                              <p className="text-xs text-gray-500 mt-1">{visitor.purposeDescription}</p>
                            )}
                          </td>
                          <td className="py-4 px-4 text-gray-600">{visitor.organization}</td>
                          <td className="py-4 px-4 text-gray-600">
                            {new Date(visitor.date).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Showing count */}
                <div className="mt-4 text-sm text-gray-600 text-center">
                  Showing {filteredVisitors.length} of {visitors.length} visitors
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Add Visitor Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setCurrentStep(1);
          setFormData({
            visitorName: '',
            mobileNumber: '',
            organization: '',
            whomToMeet: '',
            purposeOfMeet: '',
            purposeDescription: ''
          });
        }}
        title="Add Visitor"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="p-6">
          {currentStep === 1 ? (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-800 mb-4">Visitor Information</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Visitor Name *
                </label>
                <input
                  type="text"
                  value={formData.visitorName}
                  onChange={(e) => setFormData({ ...formData, visitorName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mobile No. *
                </label>
                <input
                  type="tel"
                  value={formData.mobileNumber}
                  onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Organization *
                </label>
                <input
                  type="text"
                  value={formData.organization}
                  onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-800 mb-4">Meeting Details</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Whom to Meet *
                </label>
                <input
                  type="text"
                  value={formData.whomToMeet}
                  onChange={(e) => setFormData({ ...formData, whomToMeet: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Purpose of Meet *
                </label>
                <select
                  value={formData.purposeOfMeet}
                  onChange={(e) => setFormData({ ...formData, purposeOfMeet: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Select purpose...</option>
                  {purposeOptions.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>

              {formData.purposeOfMeet === 'Other' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={formData.purposeDescription}
                    onChange={(e) => setFormData({ ...formData, purposeDescription: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    required
                  />
                </div>
              )}

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Save
                </button>
              </div>
            </div>
          )}
        </form>
      </Modal>

      {/* Modify Visitor Modal */}
      <Modal
        isOpen={showModifyModal}
        onClose={() => {
          setShowModifyModal(false);
          setModifyingVisitor(null);
          setCurrentStep(1);
          setFormData({
            visitorName: '',
            mobileNumber: '',
            organization: '',
            whomToMeet: '',
            purposeOfMeet: '',
            purposeDescription: ''
          });
        }}
        title="Modify Visitor"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="p-6">
          {currentStep === 1 ? (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-800 mb-4">Visitor Information</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Visitor Name *
                </label>
                <input
                  type="text"
                  value={formData.visitorName}
                  onChange={(e) => setFormData({ ...formData, visitorName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mobile No. *
                </label>
                <input
                  type="tel"
                  value={formData.mobileNumber}
                  onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Organization *
                </label>
                <input
                  type="text"
                  value={formData.organization}
                  onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-800 mb-4">Meeting Details</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Whom to Meet *
                </label>
                <input
                  type="text"
                  value={formData.whomToMeet}
                  onChange={(e) => setFormData({ ...formData, whomToMeet: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Purpose of Meet *
                </label>
                <select
                  value={formData.purposeOfMeet}
                  onChange={(e) => setFormData({ ...formData, purposeOfMeet: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Select purpose...</option>
                  {purposeOptions.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>

              {formData.purposeOfMeet === 'Other' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={formData.purposeDescription}
                    onChange={(e) => setFormData({ ...formData, purposeDescription: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    required
                  />
                </div>
              )}

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Update
                </button>
              </div>
            </div>
          )}
        </form>
      </Modal>
    </div>
  );
};
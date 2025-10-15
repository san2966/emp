import React, { useState } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { useData } from '../../hooks/useData';
import { Organization } from '../../types';
import { Modal } from '../Modal';

export const OrganizationsSection: React.FC = () => {
  const [showAddOrg, setShowAddOrg] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [newOrg, setNewOrg] = useState({
    name: '',
    type: '',
    ministry: ''
  });

  const { organizations, addOrganization, updateOrganization, deleteOrganization } = useData();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const org: Organization = {
      id: Date.now().toString(),
      name: newOrg.name,
      type: newOrg.type,
      ministry: newOrg.ministry,
      status: {
        proposalSubmitted: false,
        presentationDone: false,
        followupDone: false,
        tenderMeeting: false,
        bidRaised: false,
        bidAwarded: false,
        workOrderReceived: false,
        deliveryInitiated: false,
        deliveryDone: false,
        paymentDone: false,
      },
      createdAt: new Date().toISOString()
    };

    addOrganization(org);
    setNewOrg({ name: '', type: '', ministry: '' });
    setShowAddOrg(false);
  };

  const handleStatusUpdate = (orgId: string, field: keyof Organization['status'], value: boolean) => {
    const org = organizations.find(o => o.id === orgId);
    if (org) {
      updateOrganization(orgId, {
        status: { ...org.status, [field]: value }
      });
    }
  };

  const getStatusProgress = (status: Organization['status']) => {
    const total = Object.keys(status).length;
    const completed = Object.values(status).filter(Boolean).length;
    return (completed / total) * 100;
  };

  return (
    <div className="space-y-4">
      <button
        onClick={() => setShowAddOrg(true)}
        className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-400 hover:bg-purple-50 transition-colors flex items-center justify-center space-x-2 text-gray-600 hover:text-purple-600"
      >
        <Plus className="w-4 h-4" />
        <span>Add Organization</span>
      </button>

      <div className="space-y-2 max-h-48 overflow-y-auto">
        {organizations.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-4">No organizations added</p>
        ) : (
          organizations.map(org => (
            <div key={org.id} className="p-3 bg-gray-50 rounded-lg">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-800 text-sm">{org.name}</h4>
                  <p className="text-xs text-gray-600">{org.type} - {org.ministry}</p>
                </div>
                <div className="flex space-x-1">
                  <button
                    onClick={() => setSelectedOrg(org)}
                    className="p-1 hover:bg-gray-200 rounded"
                  >
                    <Edit className="w-3 h-3 text-gray-500" />
                  </button>
                  <button
                    onClick={() => deleteOrganization(org.id)}
                    className="p-1 hover:bg-red-100 rounded"
                  >
                    <Trash2 className="w-3 h-3 text-red-500" />
                  </button>
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${getStatusProgress(org.status)}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {Math.round(getStatusProgress(org.status))}% Complete
              </p>
            </div>
          ))
        )}
      </div>

      {/* Add Organization Modal */}
      <Modal
        isOpen={showAddOrg}
        onClose={() => {
          setShowAddOrg(false);
          setNewOrg({ name: '', type: '', ministry: '' });
        }}
        title="Add New Organization"
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Organization Name
            </label>
            <input
              type="text"
              value={newOrg.name}
              onChange={(e) => setNewOrg({ ...newOrg, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Organization Type
            </label>
            <input
              type="text"
              value={newOrg.type}
              onChange={(e) => setNewOrg({ ...newOrg, type: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ministry
            </label>
            <input
              type="text"
              value={newOrg.ministry}
              onChange={(e) => setNewOrg({ ...newOrg, ministry: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              required
            />
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => {
                setShowAddOrg(false);
                setNewOrg({ name: '', type: '', ministry: '' });
              }}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Save Organization
            </button>
          </div>
        </form>
      </Modal>

      {/* Organization Status Modal */}
      {selectedOrg && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedOrg(null)}
          title={`${selectedOrg.name} - Status`}
          size="lg"
        >
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(selectedOrg.status).map(([key, value]) => (
                <label key={key} className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={value}
                    onChange={(e) => handleStatusUpdate(selectedOrg.id, key as keyof Organization['status'], e.target.checked)}
                    className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                  />
                  <span className="text-sm text-gray-700 capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </span>
                </label>
              ))}
            </div>
            
            <div className="mt-6">
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-purple-600 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${getStatusProgress(selectedOrg.status)}%` }}
                />
              </div>
              <p className="text-sm text-gray-600 mt-2 text-center">
                {Math.round(getStatusProgress(selectedOrg.status))}% Complete
              </p>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
import React, { useState } from 'react';
import { Plus, Monitor, Search, Calendar, CreditCard as Edit, Trash2, Laptop, Smartphone, Printer, HardDrive } from 'lucide-react';
import { Modal } from '../Modal';
import { useSupabaseData } from '../../hooks/useSupabaseData';

interface ITAsset {
  id: string;
  assetType: string;
  registrationNumber: string;
  icon?: string;
  brandName: string;
  model: string;
  purchaseDate: string;
  invoice?: string;
  serialNumber: string;
  processor?: string;
  ramSize?: string;
  ramSn?: string;
  hddSize?: string;
  hddSn?: string;
  motherboardModel?: string;
  motherboardSn?: string;
  monitorModel?: string;
  monitorSn?: string;
  macAddress?: string;
  warrantyTill: string;
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
}

export const ITAssetManagement: React.FC = () => {
  const { getITAssets, addITAsset } = useSupabaseData();
  const [assets, setAssets] = useState<ITAsset[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showModifyModal, setShowModifyModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAssets, setSelectedAssets] = useState<string[]>([]);
  const [modifyingAsset, setModifyingAsset] = useState<ITAsset | null>(null);
  const [formData, setFormData] = useState({
    assetType: '',
    registrationNumber: '',
    brandName: '',
    model: '',
    purchaseDate: '',
    invoice: '',
    serialNumber: '',
    processor: '',
    ramSize: '',
    ramSn: '',
    hddSize: '',
    hddSn: '',
    motherboardModel: '',
    motherboardSn: '',
    monitorModel: '',
    monitorSn: '',
    macAddress: '',
    warrantyTill: '',
    assignedTo: ''
  });

  // Load IT assets from Supabase on component mount
  React.useEffect(() => {
    loadAssets();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      loadAssets();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const loadAssets = async () => {
    try {
      const data = await getITAssets();
      if (data) {
        const mappedAssets = data.map((asset: any) => ({
          id: asset.id,
          assetType: asset.asset_type,
          registrationNumber: asset.registration_number,
          icon: asset.icon,
          brandName: asset.brand_name,
          model: asset.model,
          purchaseDate: asset.purchase_date,
          invoice: asset.invoice,
          serialNumber: asset.serial_number,
          processor: asset.processor,
          ramSize: asset.ram_size,
          ramSn: asset.ram_sn,
          hddSize: asset.hdd_size,
          hddSn: asset.hdd_sn,
          motherboardModel: asset.motherboard_model,
          motherboardSn: asset.motherboard_sn,
          monitorModel: asset.monitor_model,
          monitorSn: asset.monitor_sn,
          macAddress: asset.mac_address,
          warrantyTill: asset.warranty_till,
          assignedTo: asset.assigned_to,
          createdAt: asset.created_at,
          updatedAt: asset.updated_at
        }));
        setAssets(mappedAssets);
      }
    } catch (error) {
      console.error('Error loading IT assets:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.assetType || !formData.registrationNumber || !formData.brandName || 
        !formData.model || !formData.purchaseDate || !formData.serialNumber || !formData.warrantyTill) return;

    try {
      if (modifyingAsset) {
        // Update existing asset logic would go here
        const updatedAssets = assets.map(asset => 
          asset.id === modifyingAsset.id 
            ? { ...asset, ...formData, updatedAt: new Date().toISOString() }
            : asset
        );
        setAssets(updatedAssets);
        setShowModifyModal(false);
        setModifyingAsset(null);
      } else {
        // Add new IT asset
        const assetData = {
          assetType: formData.assetType,
          registrationNumber: formData.registrationNumber,
          brandName: formData.brandName,
          model: formData.model,
          purchaseDate: formData.purchaseDate,
          invoice: formData.invoice,
          serialNumber: formData.serialNumber,
          processor: formData.processor,
          ramSize: formData.ramSize,
          ramSn: formData.ramSn,
          hddSize: formData.hddSize,
          hddSn: formData.hddSn,
          motherboardModel: formData.motherboardModel,
          motherboardSn: formData.motherboardSn,
          monitorModel: formData.monitorModel,
          monitorSn: formData.monitorSn,
          macAddress: formData.macAddress,
          warrantyTill: formData.warrantyTill,
          assignedTo: formData.assignedTo
        };

        await addITAsset(assetData);
        await loadAssets();
        setShowAddModal(false);
      }
    } catch (error) {
      console.error('Error saving IT asset:', error);
      alert('Failed to save IT asset. Please try again.');
    } finally {
      setFormData({
        assetType: '',
        registrationNumber: '',
        brandName: '',
        model: '',
        purchaseDate: '',
        invoice: '',
        serialNumber: '',
        processor: '',
        ramSize: '',
        ramSn: '',
        hddSize: '',
        hddSn: '',
        motherboardModel: '',
        motherboardSn: '',
        monitorModel: '',
        monitorSn: '',
        macAddress: '',
        warrantyTill: '',
        assignedTo: ''
      });
    }
  };

  const handleSelectAll = () => {
    if (selectedAssets.length === filteredAssets.length) {
      setSelectedAssets([]);
    } else {
      setSelectedAssets(filteredAssets.map(asset => asset.id));
    }
  };

  const handleModifySelected = () => {
    if (selectedAssets.length === 1) {
      const asset = assets.find(a => a.id === selectedAssets[0]);
      if (asset) {
        setFormData({
          assetType: asset.assetType,
          registrationNumber: asset.registrationNumber,
          brandName: asset.brandName,
          model: asset.model,
          purchaseDate: asset.purchaseDate,
          invoice: asset.invoice || '',
          serialNumber: asset.serialNumber,
          processor: asset.processor || '',
          ramSize: asset.ramSize || '',
          ramSn: asset.ramSn || '',
          hddSize: asset.hddSize || '',
          hddSn: asset.hddSn || '',
          motherboardModel: asset.motherboardModel || '',
          motherboardSn: asset.motherboardSn || '',
          monitorModel: asset.monitorModel || '',
          monitorSn: asset.monitorSn || '',
          macAddress: asset.macAddress || '',
          warrantyTill: asset.warrantyTill,
          assignedTo: asset.assignedTo || ''
        });
        setModifyingAsset(asset);
        setShowModifyModal(true);
      }
    }
  };

  const handleDeleteSelected = () => {
    const updatedAssets = assets.filter(asset => !selectedAssets.includes(asset.id));
    setAssets(updatedAssets);
    setSelectedAssets([]);
  };

  const filteredAssets = assets.filter(asset => {
    const matchesSearch = asset.registrationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         asset.brandName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         asset.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         asset.assetType.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const assetTypeOptions = [
    'Desktop',
    'Laptop',
    'Server',
    'Printer',
    'Scanner',
    'Monitor',
    'Router',
    'Switch',
    'Other'
  ];

  const getAssetIcon = (assetType: string) => {
    switch (assetType.toLowerCase()) {
      case 'desktop':
      case 'server':
        return Monitor;
      case 'laptop':
        return Laptop;
      case 'printer':
      case 'scanner':
        return Printer;
      case 'smartphone':
        return Smartphone;
      default:
        return HardDrive;
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">IT Asset Management</h2>
                <p className="text-gray-600 mt-2">Manage IT equipment and hardware assets</p>
              </div>
              <button
                onClick={() => setShowAddModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add IT Asset</span>
              </button>
            </div>
          </div>

          {/* Search Filter */}
          <div className="p-6 border-b border-gray-200">
            <div className="relative">
              <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by registration number, brand, model, or type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="p-6">
            {filteredAssets.length === 0 ? (
              <div className="text-center py-12">
                <Monitor className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-800 mb-2">
                  {assets.length === 0 ? 'No IT Assets Yet' : 'No Assets Found'}
                </h3>
                <p className="text-gray-600 mb-6">
                  {assets.length === 0 
                    ? 'Start by adding your first IT asset' 
                    : 'Try adjusting your search filter'}
                </p>
                {assets.length === 0 && (
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Add IT Asset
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
                        checked={selectedAssets.length === filteredAssets.length && filteredAssets.length > 0}
                        onChange={handleSelectAll}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">Select All</span>
                    </label>
                    {selectedAssets.length > 0 && (
                      <span className="text-sm text-gray-600">
                        {selectedAssets.length} selected
                      </span>
                    )}
                  </div>

                  {selectedAssets.length > 0 && (
                    <div className="flex space-x-2">
                      {selectedAssets.length === 1 && (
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

                {/* Assets List */}
                <div className="max-h-96 overflow-y-auto border border-gray-200 rounded-lg">
                  <table className="w-full">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700 w-12">
                          <input
                            type="checkbox"
                            checked={selectedAssets.length === filteredAssets.length && filteredAssets.length > 0}
                            onChange={handleSelectAll}
                            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                          />
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Asset</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Registration No.</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Brand & Model</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Serial Number</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Assigned To</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Warranty</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAssets.map((asset) => {
                        const IconComponent = getAssetIcon(asset.assetType);
                        const isWarrantyExpired = new Date(asset.warrantyTill) < new Date();
                        
                        return (
                          <tr 
                            key={asset.id} 
                            className={`border-b border-gray-100 hover:bg-gray-50 ${
                              selectedAssets.includes(asset.id) ? 'bg-blue-50' : ''
                            }`}
                          >
                            <td className="py-4 px-4">
                              <input
                                type="checkbox"
                                checked={selectedAssets.includes(asset.id)}
                                onChange={() => {
                                  setSelectedAssets(prev => 
                                    prev.includes(asset.id) 
                                      ? prev.filter(id => id !== asset.id)
                                      : [...prev, asset.id]
                                  );
                                }}
                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                              />
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                  <IconComponent className="w-4 h-4 text-blue-600" />
                                </div>
                                <span className="font-medium text-gray-800">{asset.assetType}</span>
                              </div>
                            </td>
                            <td className="py-4 px-4 text-gray-600 font-mono">{asset.registrationNumber}</td>
                            <td className="py-4 px-4 text-gray-600">
                              <div>
                                <div className="font-medium">{asset.brandName}</div>
                                <div className="text-sm text-gray-500">{asset.model}</div>
                              </div>
                            </td>
                            <td className="py-4 px-4 text-gray-600 font-mono text-sm">{asset.serialNumber}</td>
                            <td className="py-4 px-4 text-gray-600">
                              {asset.assignedTo || <span className="text-gray-400">Unassigned</span>}
                            </td>
                            <td className="py-4 px-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                isWarrantyExpired 
                                  ? 'bg-red-100 text-red-800' 
                                  : 'bg-green-100 text-green-800'
                              }`}>
                                {isWarrantyExpired ? 'Expired' : 'Active'}
                              </span>
                              <div className="text-xs text-gray-500 mt-1">
                                {new Date(asset.warrantyTill).toLocaleDateString()}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Showing count */}
                <div className="mt-4 text-sm text-gray-600 text-center">
                  Showing {Math.min(filteredAssets.length, 10)} of {filteredAssets.length} IT assets
                  {filteredAssets.length > 10 && " (scroll to see more)"}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Add IT Asset Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setFormData({
            assetType: '',
            registrationNumber: '',
            brandName: '',
            model: '',
            purchaseDate: '',
            invoice: '',
            serialNumber: '',
            processor: '',
            ramSize: '',
            ramSn: '',
            hddSize: '',
            hddSn: '',
            motherboardModel: '',
            motherboardSn: '',
            monitorModel: '',
            monitorSn: '',
            macAddress: '',
            warrantyTill: '',
            assignedTo: ''
          });
        }}
        title="Add IT Asset"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-96 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Asset Type *
              </label>
              <select
                value={formData.assetType}
                onChange={(e) => setFormData({ ...formData, assetType: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Select asset type...</option>
                {assetTypeOptions.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Registration Number *
              </label>
              <input
                type="text"
                value={formData.registrationNumber}
                onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Brand Name *
              </label>
              <input
                type="text"
                value={formData.brandName}
                onChange={(e) => setFormData({ ...formData, brandName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Model *
              </label>
              <input
                type="text"
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Purchase Date *
              </label>
              <input
                type="date"
                value={formData.purchaseDate}
                onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Serial Number *
              </label>
              <input
                type="text"
                value={formData.serialNumber}
                onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Warranty Till *
              </label>
              <input
                type="date"
                value={formData.warrantyTill}
                onChange={(e) => setFormData({ ...formData, warrantyTill: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Assigned To
              </label>
              <input
                type="text"
                value={formData.assignedTo}
                onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Save IT Asset
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
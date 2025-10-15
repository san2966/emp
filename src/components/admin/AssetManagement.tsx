import React, { useState } from 'react';
import { Plus, Package, CreditCard as Edit, Trash2, UserCheck, Upload } from 'lucide-react';
import { Modal } from '../Modal';
import { useSupabaseData } from '../../hooks/useSupabaseData';

interface Asset {
  id: string;
  assetName: string;
  category: string;
  brandModel: string;
  serialNumber?: string;
  purchaseDate: string;
  cost: number;
  invoiceNumber?: string;
  vendorName?: string;
  warrantyExpiry?: string;
  assetCondition: string;
  image?: string;
  assignedTo?: string;
  createdAt: string;
}

export const AssetManagement: React.FC = () => {
  const { getAssets, addAsset } = useSupabaseData();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [assignTo, setAssignTo] = useState('');
  const [formData, setFormData] = useState({
    assetName: '',
    category: '',
    brandModel: '',
    serialNumber: '',
    purchaseDate: '',
    cost: '',
    invoiceNumber: '',
    vendorName: '',
    warrantyExpiry: '',
    assetCondition: '',
    image: ''
  });

  const categories = ['Furniture', 'Stationary', 'Accessories', 'Miscellaneous', 'Other'];
  const conditions = ['New', 'Good', 'Fair', 'Poor', 'Damaged'];

  // Load assets from Supabase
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
      const data = await getAssets();
      if (data) {
        const mappedAssets = data.map((asset: any) => ({
          id: asset.id,
          assetName: asset.asset_name,
          category: asset.category,
          brandModel: asset.brand_model,
          serialNumber: asset.serial_number,
          purchaseDate: asset.purchase_date,
          cost: asset.cost,
          invoiceNumber: asset.invoice_number,
          vendorName: asset.vendor_name,
          warrantyExpiry: asset.warranty_expiry,
          assetCondition: asset.asset_condition,
          image: asset.image,
          assignedTo: asset.assigned_to,
          createdAt: asset.created_at
        }));
        setAssets(mappedAssets);
      }
    } catch (error) {
      console.error('Error loading assets:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.assetName || !formData.category || !formData.brandModel || 
        !formData.purchaseDate || !formData.cost || !formData.assetCondition) return;

    try {
    if (editingAsset) {
        // Update logic would go here
      setEditingAsset(null);
    } else {
        const assetData = {
          assetName: formData.assetName,
          category: formData.category,
          brandModel: formData.brandModel,
          serialNumber: formData.serialNumber,
          purchaseDate: formData.purchaseDate,
        cost: parseFloat(formData.cost),
          invoiceNumber: formData.invoiceNumber,
          vendorName: formData.vendorName,
          warrantyExpiry: formData.warrantyExpiry,
          assetCondition: formData.assetCondition,
          image: formData.image
      };

        await addAsset(assetData);
        await loadAssets();
    }
    } catch (error) {
      console.error('Error saving asset:', error);
      alert('Failed to save asset. Please try again.');
    }

    setFormData({
      assetName: '',
      category: '',
      brandModel: '',
      serialNumber: '',
      purchaseDate: '',
      cost: '',
      invoiceNumber: '',
      vendorName: '',
      warrantyExpiry: '',
      assetCondition: '',
      image: ''
    });
    setShowAddModal(false);
  };

  const handleEdit = (asset: Asset) => {
    setFormData({
      assetName: asset.assetName,
      category: asset.category,
      brandModel: asset.brandModel,
      serialNumber: asset.serialNumber || '',
      purchaseDate: asset.purchaseDate,
      cost: asset.cost.toString(),
      invoiceNumber: asset.invoiceNumber || '',
      vendorName: asset.vendorName || '',
      warrantyExpiry: asset.warrantyExpiry || '',
      assetCondition: asset.assetCondition,
      image: asset.image || ''
    });
    setEditingAsset(asset);
    setShowAddModal(true);
  };

  const handleDelete = (id: string) => {
    setAssets(assets.filter(asset => asset.id !== id));
  };

  const handleAssign = () => {
    if (selectedAsset && assignTo.trim()) {
      const updatedAssets = assets.map(asset => 
        asset.id === selectedAsset.id 
          ? { ...asset, assignedTo: assignTo }
          : asset
      );
      setAssets(updatedAssets);
      setShowAssignModal(false);
      setSelectedAsset(null);
      setAssignTo('');
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const totalValue = assets.reduce((sum, asset) => sum + asset.cost, 0);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Assets</p>
                <p className="text-2xl font-bold text-gray-800">{assets.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Value</p>
                <p className="text-2xl font-bold text-gray-800">₹{totalValue.toLocaleString()}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <UserCheck className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Assigned</p>
                <p className="text-2xl font-bold text-gray-800">
                  {assets.filter(asset => asset.assignedTo).length}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Asset Management</h2>
                <p className="text-gray-600 mt-2">Track and manage company assets</p>
              </div>
              <button
                onClick={() => setShowAddModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Asset</span>
              </button>
            </div>
          </div>

          <div className="p-6">
            {assets.length === 0 ? (
              <div className="text-center py-12">
                <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-800 mb-2">No Assets Yet</h3>
                <p className="text-gray-600 mb-6">Start by adding your first asset</p>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Add Asset
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {assets.map((asset) => (
                  <div key={asset.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow">
                    {/* Asset Image */}
                    <div className="h-32 bg-gray-100 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
                      {asset.image ? (
                        <img 
                          src={asset.image} 
                          alt={asset.assetName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Package className="w-12 h-12 text-gray-400" />
                      )}
                    </div>

                    {/* Asset Details */}
                    <div className="space-y-2 mb-4">
                      <h3 className="font-semibold text-gray-800">{asset.assetName}</h3>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p><span className="font-medium">Category:</span> {asset.category}</p>
                        <p><span className="font-medium">Brand/Model:</span> {asset.brandModel}</p>
                        <p><span className="font-medium">Cost:</span> ₹{asset.cost.toLocaleString()}</p>
                        <p><span className="font-medium">Condition:</span> 
                          <span className={`ml-1 px-2 py-1 rounded-full text-xs ${
                            asset.assetCondition === 'New' ? 'bg-green-100 text-green-800' :
                            asset.assetCondition === 'Good' ? 'bg-blue-100 text-blue-800' :
                            asset.assetCondition === 'Fair' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {asset.assetCondition}
                          </span>
                        </p>
                        {asset.assignedTo && (
                          <p><span className="font-medium">Assigned to:</span> {asset.assignedTo}</p>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-between space-x-2">
                      <button
                        onClick={() => {
                          setSelectedAsset(asset);
                          setShowAssignModal(true);
                        }}
                        className="px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-1 text-sm"
                      >
                        <UserCheck className="w-4 h-4" />
                        <span>Assign</span>
                      </button>
                      <button
                        onClick={() => handleEdit(asset)}
                        className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-1 text-sm"
                      >
                        <Edit className="w-4 h-4" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDelete(asset.id)}
                        className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-1 text-sm"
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

      {/* Add/Edit Asset Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setEditingAsset(null);
          setFormData({
            assetName: '',
            category: '',
            brandModel: '',
            serialNumber: '',
            purchaseDate: '',
            cost: '',
            invoiceNumber: '',
            vendorName: '',
            warrantyExpiry: '',
            assetCondition: '',
            image: ''
          });
        }}
        title={editingAsset ? 'Edit Asset' : 'Add Asset'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Asset Name *
              </label>
              <input
                type="text"
                value={formData.assetName}
                onChange={(e) => setFormData({ ...formData, assetName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Select category...</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Brand/Model *
              </label>
              <input
                type="text"
                value={formData.brandModel}
                onChange={(e) => setFormData({ ...formData, brandModel: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Serial Number (Optional)
              </label>
              <input
                type="text"
                value={formData.serialNumber}
                onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                Cost *
              </label>
              <input
                type="number"
                value={formData.cost}
                onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="0"
                step="0.01"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Invoice Number (Optional)
              </label>
              <input
                type="text"
                value={formData.invoiceNumber}
                onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Vendor Name (Optional)
              </label>
              <input
                type="text"
                value={formData.vendorName}
                onChange={(e) => setFormData({ ...formData, vendorName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Warranty Expiry Date (Optional)
              </label>
              <input
                type="date"
                value={formData.warrantyExpiry}
                onChange={(e) => setFormData({ ...formData, warrantyExpiry: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Asset Condition *
              </label>
              <select
                value={formData.assetCondition}
                onChange={(e) => setFormData({ ...formData, assetCondition: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Select condition...</option>
                {conditions.map(condition => (
                  <option key={condition} value={condition}>{condition}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Image (Optional)
            </label>
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                {formData.image ? (
                  <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <Package className="w-8 h-8 text-gray-400" />
                )}
              </div>
              <label className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2">
                <Upload className="w-4 h-4" />
                <span>Upload Image</span>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageUpload}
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
                setEditingAsset(null);
                setFormData({
                  assetName: '',
                  category: '',
                  brandModel: '',
                  serialNumber: '',
                  purchaseDate: '',
                  cost: '',
                  invoiceNumber: '',
                  vendorName: '',
                  warrantyExpiry: '',
                  assetCondition: '',
                  image: ''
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
              {editingAsset ? 'Update' : 'Save'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Assign Asset Modal */}
      <Modal
        isOpen={showAssignModal}
        onClose={() => {
          setShowAssignModal(false);
          setSelectedAsset(null);
          setAssignTo('');
        }}
        title="Assign Asset"
      >
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Employee/Department Name *
            </label>
            <input
              type="text"
              value={assignTo}
              onChange={(e) => setAssignTo(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter employee or department name"
              required
            />
          </div>

          <div className="flex space-x-3">
            <button
              onClick={() => {
                setShowAssignModal(false);
                setSelectedAsset(null);
                setAssignTo('');
              }}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAssign}
              className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Assign
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
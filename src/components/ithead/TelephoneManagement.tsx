import React, { useState } from 'react';
import { Upload, Phone, Plus } from 'lucide-react';
import { Modal } from '../Modal';

interface TelephoneEntry {
  id: string;
  department: string;
  intercom: string;
  phoneNumber: string;
  createdAt: string;
}

export const TelephoneManagement: React.FC = () => {
  const [networkImage, setNetworkImage] = useState<string>('');
  const [telephoneEntries, setTelephoneEntries] = useState<TelephoneEntry[]>([]);
  const [showImageModal, setShowImageModal] = useState(false);
  const [showTelephoneModal, setShowTelephoneModal] = useState(false);
  const [uploadImage, setUploadImage] = useState<string>('');
  const [formData, setFormData] = useState({
    department: '',
    intercom: '',
    phoneNumber: ''
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageSave = () => {
    if (uploadImage) {
      setNetworkImage(uploadImage);
      localStorage.setItem('telephone_network_image', uploadImage);
      setUploadImage('');
      setShowImageModal(false);
    }
  };

  const handleTelephoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.department || !formData.intercom || !formData.phoneNumber) return;

    const entry: TelephoneEntry = {
      id: Date.now().toString(),
      department: formData.department,
      intercom: formData.intercom,
      phoneNumber: formData.phoneNumber,
      createdAt: new Date().toISOString()
    };

    const updatedEntries = [entry, ...telephoneEntries];
    setTelephoneEntries(updatedEntries);
    localStorage.setItem('telephone_entries', JSON.stringify(updatedEntries));

    setFormData({ department: '', intercom: '', phoneNumber: '' });
    setShowTelephoneModal(false);
  };

  // Load data from localStorage on component mount
  React.useEffect(() => {
    const storedImage = localStorage.getItem('telephone_network_image');
    if (storedImage) {
      setNetworkImage(storedImage);
    }

    const storedEntries = localStorage.getItem('telephone_entries');
    if (storedEntries) {
      setTelephoneEntries(JSON.parse(storedEntries));
    }
  }, []);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Network Image Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-800">Network Image</h2>
                <p className="text-gray-600 text-sm">Telephone network topology</p>
              </div>
              <button
                onClick={() => setShowImageModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <Upload className="w-4 h-4" />
                <span>Add Image</span>
              </button>
            </div>
          </div>

          <div className="p-6">
            {!networkImage ? (
              <div className="text-center py-8">
                <Phone className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No network image uploaded</p>
              </div>
            ) : (
              <div className="text-center">
                <img 
                  src={networkImage} 
                  alt="Telephone Network" 
                  className="max-w-full h-auto rounded-lg shadow-lg mx-auto"
                  style={{ maxHeight: '400px' }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Telephone Numbers Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-800">Telephone Numbers</h2>
                <p className="text-gray-600 text-sm">Manage department phone numbers and intercoms</p>
              </div>
              <button
                onClick={() => setShowTelephoneModal(true)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>
          </div>

          <div className="p-6">
            {telephoneEntries.length === 0 ? (
              <div className="text-center py-8">
                <Phone className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No telephone entries yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Department/User</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Intercom</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Phone No.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {telephoneEntries.map((entry) => (
                      <tr key={entry.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                              <Phone className="w-4 h-4 text-green-600" />
                            </div>
                            <span className="font-medium text-gray-800">{entry.department}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-gray-600">{entry.intercom}</td>
                        <td className="py-4 px-4 text-gray-600">{entry.phoneNumber}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Upload Image Modal */}
      <Modal
        isOpen={showImageModal}
        onClose={() => {
          setShowImageModal(false);
          setUploadImage('');
        }}
        title="Upload Network Image"
      >
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Image *
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              {uploadImage ? (
                <div>
                  <img 
                    src={uploadImage} 
                    alt="Preview" 
                    className="max-w-full h-48 object-contain mx-auto mb-4"
                  />
                  <p className="text-sm text-green-600">Image selected</p>
                </div>
              ) : (
                <div>
                  <Phone className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">Select an image to upload</p>
                </div>
              )}
              <label className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                <Upload className="w-4 h-4 inline mr-2" />
                Choose File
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
              onClick={() => {
                setShowImageModal(false);
                setUploadImage('');
              }}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleImageSave}
              disabled={!uploadImage}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Save
            </button>
          </div>
        </div>
      </Modal>

      {/* Add Telephone Entry Modal */}
      <Modal
        isOpen={showTelephoneModal}
        onClose={() => {
          setShowTelephoneModal(false);
          setFormData({ department: '', intercom: '', phoneNumber: '' });
        }}
        title="Add Telephone Entry"
      >
        <form onSubmit={handleTelephoneSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Department/User *
            </label>
            <input
              type="text"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter department or user name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Intercom *
            </label>
            <input
              type="text"
              value={formData.intercom}
              onChange={(e) => setFormData({ ...formData, intercom: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter intercom number"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone No. *
            </label>
            <input
              type="tel"
              value={formData.phoneNumber}
              onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter phone number"
              required
            />
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => {
                setShowTelephoneModal(false);
                setFormData({ department: '', intercom: '', phoneNumber: '' });
              }}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Save
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
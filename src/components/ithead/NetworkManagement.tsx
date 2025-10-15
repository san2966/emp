import React, { useState } from 'react';
import { Upload, Network } from 'lucide-react';
import { Modal } from '../Modal';

export const NetworkManagement: React.FC = () => {
  const [networkImage, setNetworkImage] = useState<string>('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadImage, setUploadImage] = useState<string>('');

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

  const handleSave = () => {
    if (uploadImage) {
      setNetworkImage(uploadImage);
      localStorage.setItem('network_image', uploadImage);
      setUploadImage('');
      setShowUploadModal(false);
    }
  };

  // Load network image from localStorage on component mount
  React.useEffect(() => {
    const storedImage = localStorage.getItem('network_image');
    if (storedImage) {
      setNetworkImage(storedImage);
    }
  }, []);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Network Management</h2>
                <p className="text-gray-600 mt-2">Manage network topology and diagrams</p>
              </div>
              <button
                onClick={() => setShowUploadModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <Upload className="w-4 h-4" />
                <span>Add Image</span>
              </button>
            </div>
          </div>

          <div className="p-6">
            {!networkImage ? (
              <div className="text-center py-12">
                <Network className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-800 mb-2">No Network Image</h3>
                <p className="text-gray-600 mb-6">Upload a network diagram or topology image</p>
                <button
                  onClick={() => setShowUploadModal(true)}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Add Image
                </button>
              </div>
            ) : (
              <div className="text-center">
                <img 
                  src={networkImage} 
                  alt="Network Diagram" 
                  className="max-w-full h-auto rounded-lg shadow-lg mx-auto"
                />
                <div className="mt-4">
                  <button
                    onClick={() => setShowUploadModal(true)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Replace Image
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Upload Image Modal */}
      <Modal
        isOpen={showUploadModal}
        onClose={() => {
          setShowUploadModal(false);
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
                  <Network className="w-12 h-12 text-gray-400 mx-auto mb-4" />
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
                setShowUploadModal(false);
                setUploadImage('');
              }}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!uploadImage}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Save
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
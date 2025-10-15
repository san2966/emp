import React, { useState } from 'react';
import { Plus, ArrowDown, ArrowUp, Upload, FileText } from 'lucide-react';
import { Modal } from '../Modal';

interface InwardRecord {
  id: string;
  date: string;
  senderName: string;
  modeOfReceipt: string[];
  documentType?: string;
  referenceNumber?: string;
  receiverName: string;
  remarks?: string;
  document?: string;
  createdAt: string;
}

interface OutwardRecord {
  id: string;
  date: string;
  receiverName: string;
  dispatchMode: string[];
  documentType?: string;
  senderName: string;
  courierDetails?: string;
  remarks?: string;
  document?: string;
  createdAt: string;
}

export const InwardOutward: React.FC = () => {
  const [inwardRecords, setInwardRecords] = useState<InwardRecord[]>([]);
  const [outwardRecords, setOutwardRecords] = useState<OutwardRecord[]>([]);
  const [showInwardModal, setShowInwardModal] = useState(false);
  const [showOutwardModal, setShowOutwardModal] = useState(false);
  const [inwardForm, setInwardForm] = useState({
    date: '',
    senderName: '',
    modeOfReceipt: [] as string[],
    documentType: '',
    referenceNumber: '',
    receiverName: '',
    remarks: '',
    document: ''
  });
  const [outwardForm, setOutwardForm] = useState({
    date: '',
    receiverName: '',
    dispatchMode: [] as string[],
    documentType: '',
    senderName: '',
    courierDetails: '',
    remarks: '',
    document: ''
  });

  const modeOptions = ['Courier', 'Email', 'Hand-delivery', 'By Post'];

  const handleInwardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!inwardForm.date || !inwardForm.senderName || !inwardForm.receiverName || inwardForm.modeOfReceipt.length === 0) return;

    const record: InwardRecord = {
      id: Date.now().toString(),
      ...inwardForm,
      createdAt: new Date().toISOString()
    };

    setInwardRecords([record, ...inwardRecords]);
    setInwardForm({
      date: '',
      senderName: '',
      modeOfReceipt: [],
      documentType: '',
      referenceNumber: '',
      receiverName: '',
      remarks: '',
      document: ''
    });
    setShowInwardModal(false);
  };

  const handleOutwardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!outwardForm.date || !outwardForm.receiverName || !outwardForm.senderName || outwardForm.dispatchMode.length === 0) return;

    const record: OutwardRecord = {
      id: Date.now().toString(),
      ...outwardForm,
      createdAt: new Date().toISOString()
    };

    setOutwardRecords([record, ...outwardRecords]);
    setOutwardForm({
      date: '',
      receiverName: '',
      dispatchMode: [],
      documentType: '',
      senderName: '',
      courierDetails: '',
      remarks: '',
      document: ''
    });
    setShowOutwardModal(false);
  };

  const handleInwardModeChange = (mode: string) => {
    setInwardForm(prev => ({
      ...prev,
      modeOfReceipt: prev.modeOfReceipt.includes(mode)
        ? prev.modeOfReceipt.filter(m => m !== mode)
        : [...prev.modeOfReceipt, mode]
    }));
  };

  const handleOutwardModeChange = (mode: string) => {
    setOutwardForm(prev => ({
      ...prev,
      dispatchMode: prev.dispatchMode.includes(mode)
        ? prev.dispatchMode.filter(m => m !== mode)
        : [...prev.dispatchMode, mode]
    }));
  };

  const handleInwardDocumentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setInwardForm({ ...inwardForm, document: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOutwardDocumentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setOutwardForm({ ...outwardForm, document: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Inward Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <ArrowDown className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">Inward</h2>
                    <p className="text-gray-600 text-sm">Incoming documents and packages</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowInwardModal(true)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Inward</span>
                </button>
              </div>
            </div>

            <div className="p-6">
              {inwardRecords.length === 0 ? (
                <div className="text-center py-8">
                  <ArrowDown className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No inward records yet</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-2 font-semibold text-gray-700">Date</th>
                        <th className="text-left py-2 font-semibold text-gray-700">Sender</th>
                        <th className="text-left py-2 font-semibold text-gray-700">Type</th>
                        <th className="text-left py-2 font-semibold text-gray-700">Receiver</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inwardRecords.map((record) => (
                        <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 text-gray-800">
                            {new Date(record.date).toLocaleDateString()}
                          </td>
                          <td className="py-3 text-gray-800">{record.senderName}</td>
                          <td className="py-3 text-gray-600">{record.documentType || '-'}</td>
                          <td className="py-3 text-gray-800">{record.receiverName}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Outward Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                    <ArrowUp className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">Outward</h2>
                    <p className="text-gray-600 text-sm">Outgoing documents and packages</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowOutwardModal(true)}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Outward</span>
                </button>
              </div>
            </div>

            <div className="p-6">
              {outwardRecords.length === 0 ? (
                <div className="text-center py-8">
                  <ArrowUp className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No outward records yet</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-2 font-semibold text-gray-700">Date</th>
                        <th className="text-left py-2 font-semibold text-gray-700">Receiver</th>
                        <th className="text-left py-2 font-semibold text-gray-700">Type</th>
                        <th className="text-left py-2 font-semibold text-gray-700">Sender</th>
                      </tr>
                    </thead>
                    <tbody>
                      {outwardRecords.map((record) => (
                        <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 text-gray-800">
                            {new Date(record.date).toLocaleDateString()}
                          </td>
                          <td className="py-3 text-gray-800">{record.receiverName}</td>
                          <td className="py-3 text-gray-600">{record.documentType || '-'}</td>
                          <td className="py-3 text-gray-800">{record.senderName}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Inward Modal */}
      <Modal
        isOpen={showInwardModal}
        onClose={() => {
          setShowInwardModal(false);
          setInwardForm({
            date: '',
            senderName: '',
            modeOfReceipt: [],
            documentType: '',
            referenceNumber: '',
            receiverName: '',
            remarks: '',
            document: ''
          });
        }}
        title="Add Inward Record"
        size="lg"
      >
        <form onSubmit={handleInwardSubmit} className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left side - Document Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload Documents (Optional)
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <label className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                  <Upload className="w-4 h-4 inline mr-2" />
                  Choose File
                  <input 
                    type="file" 
                    accept="image/*,application/pdf" 
                    onChange={handleInwardDocumentUpload}
                    className="hidden" 
                  />
                </label>
                {inwardForm.document && (
                  <p className="text-sm text-green-600 mt-2">Document uploaded</p>
                )}
              </div>
            </div>

            {/* Right side - Form */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date *
                </label>
                <input
                  type="date"
                  value={inwardForm.date}
                  onChange={(e) => setInwardForm({ ...inwardForm, date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sender Name/Organization *
                </label>
                <input
                  type="text"
                  value={inwardForm.senderName}
                  onChange={(e) => setInwardForm({ ...inwardForm, senderName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mode of Receipt *
                </label>
                <div className="space-y-2">
                  {modeOptions.map(mode => (
                    <label key={mode} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={inwardForm.modeOfReceipt.includes(mode)}
                        onChange={() => handleInwardModeChange(mode)}
                        className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">{mode}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Document/Package Type (Optional)
                </label>
                <input
                  type="text"
                  value={inwardForm.documentType}
                  onChange={(e) => setInwardForm({ ...inwardForm, documentType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reference Number (Optional)
                </label>
                <input
                  type="text"
                  value={inwardForm.referenceNumber}
                  onChange={(e) => setInwardForm({ ...inwardForm, referenceNumber: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Receiver Name/Department *
                </label>
                <input
                  type="text"
                  value={inwardForm.receiverName}
                  onChange={(e) => setInwardForm({ ...inwardForm, receiverName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Remarks/Notes (Optional)
                </label>
                <textarea
                  value={inwardForm.remarks}
                  onChange={(e) => setInwardForm({ ...inwardForm, remarks: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  rows={3}
                />
              </div>
            </div>
          </div>

          <div className="flex space-x-3 mt-6">
            <button
              type="button"
              onClick={() => setShowInwardModal(false)}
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

      {/* Outward Modal */}
      <Modal
        isOpen={showOutwardModal}
        onClose={() => {
          setShowOutwardModal(false);
          setOutwardForm({
            date: '',
            receiverName: '',
            dispatchMode: [],
            documentType: '',
            senderName: '',
            courierDetails: '',
            remarks: '',
            document: ''
          });
        }}
        title="Add Outward Record"
        size="lg"
      >
        <form onSubmit={handleOutwardSubmit} className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left side - Document Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload Documents (Optional)
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <label className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                  <Upload className="w-4 h-4 inline mr-2" />
                  Choose File
                  <input 
                    type="file" 
                    accept="image/*,application/pdf" 
                    onChange={handleOutwardDocumentUpload}
                    className="hidden" 
                  />
                </label>
                {outwardForm.document && (
                  <p className="text-sm text-green-600 mt-2">Document uploaded</p>
                )}
              </div>
            </div>

            {/* Right side - Form */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date *
                </label>
                <input
                  type="date"
                  value={outwardForm.date}
                  onChange={(e) => setOutwardForm({ ...outwardForm, date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Receiver Name/Department *
                </label>
                <input
                  type="text"
                  value={outwardForm.receiverName}
                  onChange={(e) => setOutwardForm({ ...outwardForm, receiverName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dispatch Mode *
                </label>
                <div className="space-y-2">
                  {modeOptions.map(mode => (
                    <label key={mode} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={outwardForm.dispatchMode.includes(mode)}
                        onChange={() => handleOutwardModeChange(mode)}
                        className="w-4 h-4 text-red-600 rounded focus:ring-red-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">{mode}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Document/Package Type (Optional)
                </label>
                <input
                  type="text"
                  value={outwardForm.documentType}
                  onChange={(e) => setOutwardForm({ ...outwardForm, documentType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sender Name/Organization *
                </label>
                <input
                  type="text"
                  value={outwardForm.senderName}
                  onChange={(e) => setOutwardForm({ ...outwardForm, senderName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Courier Details (Optional)
                </label>
                <input
                  type="text"
                  value={outwardForm.courierDetails}
                  onChange={(e) => setOutwardForm({ ...outwardForm, courierDetails: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Remarks/Notes (Optional)
                </label>
                <textarea
                  value={outwardForm.remarks}
                  onChange={(e) => setOutwardForm({ ...outwardForm, remarks: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  rows={3}
                />
              </div>
            </div>
          </div>

          <div className="flex space-x-3 mt-6">
            <button
              type="button"
              onClick={() => setShowOutwardModal(false)}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Save
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
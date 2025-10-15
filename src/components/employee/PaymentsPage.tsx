import React, { useState, useEffect } from 'react';
import { Plus, Plane, Receipt, Upload } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useSupabaseData } from '../../hooks/useSupabaseData';
import { Modal } from '../Modal';

interface Payment {
  id: string;
  type: 'travel' | 'miscellaneous';
  amount: number;
  date: string;
  receiptLink: string;
  description: string;
  from?: string;
  to?: string;
  purposeOfTravel?: string;
  createdAt: string;
}

export const PaymentsPage: React.FC = () => {
  const { user } = useAuth();
  const { getPayments, addPayment } = useSupabaseData();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [showTravelModal, setShowTravelModal] = useState(false);
  const [showMiscModal, setShowMiscModal] = useState(false);
  const [travelForm, setTravelForm] = useState({
    from: '',
    to: '',
    purposeOfTravel: '',
    date: '',
    document: '',
    amount: ''
  });
  const [miscForm, setMiscForm] = useState({
    date: '',
    purpose: '',
    document: '',
    amount: ''
  });

  useEffect(() => {
    if (user) {
      loadPayments();
      
      // Set up real-time listeners
      const handlePaymentsUpdate = () => loadPayments();
      const handleGeneralRefresh = () => loadPayments();

      window.addEventListener('payments_updated', handlePaymentsUpdate);
      window.addEventListener('supabase_refresh', handleGeneralRefresh);

      // Auto-refresh every 15 seconds
      const interval = setInterval(() => {
        loadPayments();
      }, 15000);

      return () => clearInterval(interval);
    }
  }, [user]);

  const loadPayments = async () => {
    if (!user) return;
    try {
      const data = await getPayments(user.id);
      if (data) {
        setPayments(data.map((payment: any) => ({
          id: payment.id,
          type: payment.payment_category as 'travel' | 'miscellaneous',
          amount: payment.amount,
          date: payment.payment_date,
          receiptLink: payment.receipt_link,
          description: payment.description,
          from: payment.from_location,
          to: payment.to_location,
          purposeOfTravel: payment.purpose_of_travel,
          createdAt: payment.created_at
        })));
      }
    } catch (error) {
      console.error('Error loading payments:', error);
    }
  };

  const handleTravelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    if (!travelForm.from || !travelForm.to || !travelForm.purposeOfTravel || 
        !travelForm.date || !travelForm.amount) return;

    try {
      const paymentData = {
        employeeId: user.id,
        category: 'travel',
        amount: parseFloat(travelForm.amount),
        date: travelForm.date,
        receiptLink: travelForm.document || '#',
        description: travelForm.purposeOfTravel,
        from: travelForm.from,
        to: travelForm.to,
        purposeOfTravel: travelForm.purposeOfTravel
      };

      await addPayment(paymentData);
      await loadPayments();
      setTravelForm({
        from: '',
        to: '',
        purposeOfTravel: '',
        date: '',
        document: '',
        amount: ''
      });
      setShowTravelModal(false);
    } catch (error) {
      console.error('Error saving travel payment:', error);
      alert('Failed to save travel payment. Please try again.');
    }
  };

  const handleMiscSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    if (!miscForm.date || !miscForm.purpose || !miscForm.amount) return;

    try {
      const paymentData = {
        employeeId: user.id,
        category: 'miscellaneous',
        amount: parseFloat(miscForm.amount),
        date: miscForm.date,
        receiptLink: miscForm.document || '#',
        description: miscForm.purpose
      };

      await addPayment(paymentData);
      await loadPayments();
      setMiscForm({
        date: '',
        purpose: '',
        document: '',
        amount: ''
      });
      setShowMiscModal(false);
    } catch (error) {
      console.error('Error saving miscellaneous payment:', error);
      alert('Failed to save payment. Please try again.');
    }
  };

  const handleTravelDocumentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTravelForm({ ...travelForm, document: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMiscDocumentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setMiscForm({ ...miscForm, document: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const travelPayments = payments.filter(p => p.type === 'travel');
  const miscPayments = payments.filter(p => p.type === 'miscellaneous');

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Travelling Expense Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Plane className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">Travelling Expense</h2>
                    <p className="text-gray-600 text-sm">Track your travel expenses</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowTravelModal(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>ADD</span>
                </button>
              </div>
            </div>

            <div className="p-6">
              {travelPayments.length === 0 ? (
                <div className="text-center py-8">
                  <Plane className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No travel expenses yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {travelPayments.map((payment) => (
                    <div key={payment.id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-gray-800">{payment.from} → {payment.to}</p>
                          <p className="text-sm text-gray-600">{payment.purposeOfTravel}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(payment.date).toLocaleDateString()}
                          </p>
                        </div>
                        <span className="font-bold text-blue-600">₹{payment.amount.toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Miscellaneous Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <Receipt className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">Miscellaneous</h2>
                    <p className="text-gray-600 text-sm">Other expense claims</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowMiscModal(true)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>ADD</span>
                </button>
              </div>
            </div>

            <div className="p-6">
              {miscPayments.length === 0 ? (
                <div className="text-center py-8">
                  <Receipt className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No miscellaneous expenses yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {miscPayments.map((payment) => (
                    <div key={payment.id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-gray-800">{payment.description}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(payment.date).toLocaleDateString()}
                          </p>
                        </div>
                        <span className="font-bold text-green-600">₹{payment.amount.toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Travel Expense Modal */}
      <Modal
        isOpen={showTravelModal}
        onClose={() => {
          setShowTravelModal(false);
          setTravelForm({
            from: '',
            to: '',
            purposeOfTravel: '',
            date: '',
            document: '',
            amount: ''
          });
        }}
        title="Add Travel Expense"
      >
        <form onSubmit={handleTravelSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                From *
              </label>
              <input
                type="text"
                value={travelForm.from}
                onChange={(e) => setTravelForm({ ...travelForm, from: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                To *
              </label>
              <input
                type="text"
                value={travelForm.to}
                onChange={(e) => setTravelForm({ ...travelForm, to: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Purpose of Travelling *
            </label>
            <input
              type="text"
              value={travelForm.purposeOfTravel}
              onChange={(e) => setTravelForm({ ...travelForm, purposeOfTravel: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date *
            </label>
            <input
              type="date"
              value={travelForm.date}
              onChange={(e) => setTravelForm({ ...travelForm, date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Document
            </label>
            <label className="cursor-pointer bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors flex items-center space-x-2">
              <Upload className="w-4 h-4" />
              <span>Choose File</span>
              <input 
                type="file" 
                accept="image/*,application/pdf" 
                onChange={handleTravelDocumentUpload}
                className="hidden" 
              />
            </label>
            {travelForm.document && (
              <p className="text-sm text-green-600 mt-1">Document uploaded</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount *
            </label>
            <input
              type="number"
              value={travelForm.amount}
              onChange={(e) => setTravelForm({ ...travelForm, amount: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              min="0"
              step="0.01"
              required
            />
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => setShowTravelModal(false)}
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

      {/* Miscellaneous Modal */}
      <Modal
        isOpen={showMiscModal}
        onClose={() => {
          setShowMiscModal(false);
          setMiscForm({
            date: '',
            purpose: '',
            document: '',
            amount: ''
          });
        }}
        title="Add Miscellaneous Expense"
      >
        <form onSubmit={handleMiscSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date *
            </label>
            <input
              type="date"
              value={miscForm.date}
              onChange={(e) => setMiscForm({ ...miscForm, date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Purpose of Payment *
            </label>
            <input
              type="text"
              value={miscForm.purpose}
              onChange={(e) => setMiscForm({ ...miscForm, purpose: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Document
            </label>
            <label className="cursor-pointer bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors flex items-center space-x-2">
              <Upload className="w-4 h-4" />
              <span>Choose File</span>
              <input 
                type="file" 
                accept="image/*,application/pdf" 
                onChange={handleMiscDocumentUpload}
                className="hidden" 
              />
            </label>
            {miscForm.document && (
              <p className="text-sm text-green-600 mt-1">Document uploaded</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount *
            </label>
            <input
              type="number"
              value={miscForm.amount}
              onChange={(e) => setMiscForm({ ...miscForm, amount: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              min="0"
              step="0.01"
              required
            />
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => setShowMiscModal(false)}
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
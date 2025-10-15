import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Clock, CheckCircle, XCircle, Upload } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import { Modal } from '../Modal';

interface LeaveRequest {
  id: string;
  leaveType: 'paid' | 'medical' | 'exchange';
  leaveDate: string;
  reason: string;
  medicalCertificate?: string;
  workingDate?: string;
  reasonForWorking?: string;
  leaveDateExchange?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

interface LeaveBalance {
  paidLeavesTotal: number;
  paidLeavesUsed: number;
  medicalLeavesTotal: number;
  medicalLeavesUsed: number;
}

export const LeaveManager: React.FC = () => {
  const { user } = useAuth();
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [leaveBalance, setLeaveBalance] = useState<LeaveBalance>({
    paidLeavesTotal: 12,
    paidLeavesUsed: 0,
    medicalLeavesTotal: 6,
    medicalLeavesUsed: 0
  });
  const [showPaidModal, setShowPaidModal] = useState(false);
  const [showMedicalModal, setShowMedicalModal] = useState(false);
  const [showExchangeModal, setShowExchangeModal] = useState(false);
  const [paidForm, setPaidForm] = useState({
    date: '',
    reason: ''
  });
  const [medicalForm, setMedicalForm] = useState({
    date: '',
    reason: '',
    certificate: ''
  });
  const [exchangeForm, setExchangeForm] = useState({
    workingDate: '',
    reasonForWorking: '',
    leaveDate: ''
  });

  useEffect(() => {
    if (user) {
      loadLeaveData();
    }
  }, [user]);

  const loadLeaveData = async () => {
    if (!user) return;
    
    // Load leave requests
    const { data: requests, error: requestsError } = await supabase
      .from('leave_requests')
      .select('*')
      .eq('employee_id', user.id)
      .order('created_at', { ascending: false });

    if (!requestsError && requests) {
      setLeaveRequests(requests.map(req => ({
        id: req.id,
        leaveType: req.leave_type,
        leaveDate: req.leave_date,
        reason: req.reason,
        medicalCertificate: req.medical_certificate,
        workingDate: req.working_date,
        reasonForWorking: req.reason_for_working,
        leaveDateExchange: req.leave_date_exchange,
        status: req.status,
        createdAt: req.created_at
      })));
    }

    // Load leave balance
    const { data: balance, error: balanceError } = await supabase
      .from('leave_balances')
      .select('*')
      .eq('employee_id', user.id)
      .single();

    if (!balanceError && balance) {
      setLeaveBalance({
        paidLeavesTotal: balance.paid_leaves_total,
        paidLeavesUsed: balance.paid_leaves_used,
        medicalLeavesTotal: balance.medical_leaves_total,
        medicalLeavesUsed: balance.medical_leaves_used
      });
    }
  };

  const handlePaidLeaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !paidForm.date || !paidForm.reason) return;

    const { error } = await supabase
      .from('leave_requests')
      .insert({
        employee_id: user.id,
        leave_type: 'paid',
        leave_date: paidForm.date,
        reason: paidForm.reason
      });

    if (!error) {
      await loadLeaveData();
      setPaidForm({ date: '', reason: '' });
      setShowPaidModal(false);
    }
  };

  const handleMedicalLeaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !medicalForm.date || !medicalForm.reason) return;

    const { error } = await supabase
      .from('leave_requests')
      .insert({
        employee_id: user.id,
        leave_type: 'medical',
        leave_date: medicalForm.date,
        reason: medicalForm.reason,
        medical_certificate: medicalForm.certificate
      });

    if (!error) {
      await loadLeaveData();
      setMedicalForm({ date: '', reason: '', certificate: '' });
      setShowMedicalModal(false);
    }
  };

  const handleExchangeLeaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !exchangeForm.workingDate || !exchangeForm.reasonForWorking || !exchangeForm.leaveDate) return;

    const { error } = await supabase
      .from('leave_requests')
      .insert({
        employee_id: user.id,
        leave_type: 'exchange',
        leave_date: exchangeForm.leaveDate,
        reason: exchangeForm.reasonForWorking,
        working_date: exchangeForm.workingDate,
        reason_for_working: exchangeForm.reasonForWorking,
        leave_date_exchange: exchangeForm.leaveDate
      });

    if (!error) {
      await loadLeaveData();
      setExchangeForm({ workingDate: '', reasonForWorking: '', leaveDate: '' });
      setShowExchangeModal(false);
    }
  };

  const handleMedicalCertificateUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setMedicalForm({ ...medicalForm, certificate: reader.result as string });
      };
      reader.readAsDataURL(file);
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
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Leave Manager</h1>
        <p className="text-gray-600">Manage your leave requests and track your balance</p>
      </div>

      {/* Leave Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Paid Leaves */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Paid Leaves</h3>
            <Calendar className="w-6 h-6 text-blue-600" />
          </div>
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Used</span>
              <span className="font-medium">{leaveBalance.paidLeavesUsed} days</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Remaining</span>
              <span className="font-medium text-green-600">
                {leaveBalance.paidLeavesTotal - leaveBalance.paidLeavesUsed} days
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{ width: `${(leaveBalance.paidLeavesUsed / leaveBalance.paidLeavesTotal) * 100}%` }}
              ></div>
            </div>
            <p className="text-center text-sm font-medium text-gray-700">
              Total Leaves = {leaveBalance.paidLeavesTotal}
            </p>
          </div>
          <button
            onClick={() => setShowPaidModal(true)}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Take Leave
          </button>
        </div>

        {/* Medical Leaves */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Medical Leaves</h3>
            <Calendar className="w-6 h-6 text-red-600" />
          </div>
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Used</span>
              <span className="font-medium">{leaveBalance.medicalLeavesUsed} days</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Remaining</span>
              <span className="font-medium text-green-600">
                {leaveBalance.medicalLeavesTotal - leaveBalance.medicalLeavesUsed} days
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-red-600 h-2 rounded-full transition-all"
                style={{ width: `${(leaveBalance.medicalLeavesUsed / leaveBalance.medicalLeavesTotal) * 100}%` }}
              ></div>
            </div>
            <p className="text-center text-sm font-medium text-gray-700">
              Total Leave = {leaveBalance.medicalLeavesTotal}
            </p>
          </div>
          <button
            onClick={() => setShowMedicalModal(true)}
            className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Take Leave
          </button>
        </div>

        {/* Exchange Leave */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Exchange Leave</h3>
            <Calendar className="w-6 h-6 text-green-600" />
          </div>
          <div className="space-y-2 mb-4">
            <p className="text-sm text-gray-600 text-center">
              Work on a holiday/weekend and take leave on a working day
            </p>
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="text-sm text-green-800 text-center">
                No limit on exchange leaves
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowExchangeModal(true)}
            className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            Take Leave
          </button>
        </div>
      </div>

      {/* Leave Requests History */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Leave Requests History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Reason
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Applied
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {leaveRequests.map((request) => (
                <tr key={request.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-medium text-gray-900 capitalize">
                      {request.leaveType}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(request.leaveDate).toLocaleDateString()}
                    {request.leaveType === 'exchange' && request.workingDate && (
                      <div className="text-xs text-gray-500">
                        Working: {new Date(request.workingDate).toLocaleDateString()}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                    {request.reason}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(request.status)}
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusColor(request.status)}`}>
                        {request.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(request.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Paid Leave Modal */}
      <Modal
        isOpen={showPaidModal}
        onClose={() => {
          setShowPaidModal(false);
          setPaidForm({ date: '', reason: '' });
        }}
        title="Take Paid Leave"
      >
        <form onSubmit={handlePaidLeaveSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date *
            </label>
            <input
              type="date"
              value={paidForm.date}
              onChange={(e) => setPaidForm({ ...paidForm, date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reason For Leave *
            </label>
            <textarea
              value={paidForm.reason}
              onChange={(e) => setPaidForm({ ...paidForm, reason: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              required
            />
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => setShowPaidModal(false)}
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

      {/* Medical Leave Modal */}
      <Modal
        isOpen={showMedicalModal}
        onClose={() => {
          setShowMedicalModal(false);
          setMedicalForm({ date: '', reason: '', certificate: '' });
        }}
        title="Take Medical Leave"
      >
        <form onSubmit={handleMedicalLeaveSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date *
            </label>
            <input
              type="date"
              value={medicalForm.date}
              onChange={(e) => setMedicalForm({ ...medicalForm, date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reason For Leave *
            </label>
            <textarea
              value={medicalForm.reason}
              onChange={(e) => setMedicalForm({ ...medicalForm, reason: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              rows={3}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Medical Certificate *
            </label>
            <label className="cursor-pointer bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors flex items-center space-x-2">
              <Upload className="w-4 h-4" />
              <span>Choose File</span>
              <input 
                type="file" 
                accept="image/*,application/pdf" 
                onChange={handleMedicalCertificateUpload}
                className="hidden" 
              />
            </label>
            {medicalForm.certificate && (
              <p className="text-sm text-green-600 mt-1">Certificate uploaded</p>
            )}
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => setShowMedicalModal(false)}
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

      {/* Exchange Leave Modal */}
      <Modal
        isOpen={showExchangeModal}
        onClose={() => {
          setShowExchangeModal(false);
          setExchangeForm({ workingDate: '', reasonForWorking: '', leaveDate: '' });
        }}
        title="Take Exchange Leave"
      >
        <form onSubmit={handleExchangeLeaveSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date of Working *
            </label>
            <input
              type="date"
              value={exchangeForm.workingDate}
              onChange={(e) => setExchangeForm({ ...exchangeForm, workingDate: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reason For Working *
            </label>
            <textarea
              value={exchangeForm.reasonForWorking}
              onChange={(e) => setExchangeForm({ ...exchangeForm, reasonForWorking: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              rows={3}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date of Leave *
            </label>
            <input
              type="date"
              value={exchangeForm.leaveDate}
              onChange={(e) => setExchangeForm({ ...exchangeForm, leaveDate: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            />
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => setShowExchangeModal(false)}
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
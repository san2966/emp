import React, { useState, useMemo } from 'react';
import { Receipt, Plane, Filter, ExternalLink } from 'lucide-react';
import { useData } from '../../hooks/useData';

export const VouchersPage: React.FC = () => {
  const { payments, employees } = useData();
  const [activeTab, setActiveTab] = useState<'voucher' | 'travel'>('voucher');
  const [filters, setFilters] = useState({
    employee: '',
    year: '',
    month: ''
  });

  const getEmployeeName = (employeeId: string) => {
    const employee = employees.find(emp => emp.id === employeeId);
    return employee ? employee.employeeName : 'Unknown Employee';
  };

  const filteredPayments = useMemo(() => {
    return payments.filter(payment => {
      if (payment.type !== activeTab) return false;
      
      if (filters.employee && payment.employeeId !== filters.employee) return false;
      
      const paymentDate = new Date(payment.date);
      if (filters.year && paymentDate.getFullYear().toString() !== filters.year) return false;
      if (filters.month && (paymentDate.getMonth() + 1).toString() !== filters.month) return false;
      
      return true;
    });
  }, [payments, activeTab, filters]);

  const totalAmount = filteredPayments.reduce((sum, payment) => sum + payment.amount, 0);

  const generateYearOptions = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let year = currentYear; year >= currentYear - 10; year--) {
      years.push(year);
    }
    return years;
  };

  const generateMonthOptions = () => {
    return [
      { value: '1', label: 'January' },
      { value: '2', label: 'February' },
      { value: '3', label: 'March' },
      { value: '4', label: 'April' },
      { value: '5', label: 'May' },
      { value: '6', label: 'June' },
      { value: '7', label: 'July' },
      { value: '8', label: 'August' },
      { value: '9', label: 'September' },
      { value: '10', label: 'October' },
      { value: '11', label: 'November' },
      { value: '12', label: 'December' }
    ];
  };

  const clearFilters = () => {
    setFilters({ employee: '', year: '', month: '' });
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800">Vouchers & Travel Expenses</h2>
            <p className="text-gray-600 mt-2">Manage and filter employee expense records</p>
          </div>

          {/* Tab Selection */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex space-x-1 bg-gray-100 rounded-lg p-1 mb-6">
              <button
                onClick={() => setActiveTab('voucher')}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors flex items-center justify-center space-x-2 ${
                  activeTab === 'voucher'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <Receipt className="w-4 h-4" />
                <span>Vouchers</span>
              </button>
              <button
                onClick={() => setActiveTab('travel')}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors flex items-center justify-center space-x-2 ${
                  activeTab === 'travel'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <Plane className="w-4 h-4" />
                <span>Travel Expenses</span>
              </button>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Employee
                </label>
                <select
                  value={filters.employee}
                  onChange={(e) => setFilters({ ...filters, employee: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Employees</option>
                  {employees.map(employee => (
                    <option key={employee.id} value={employee.id}>
                      {employee.employeeName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Year
                </label>
                <select
                  value={filters.year}
                  onChange={(e) => setFilters({ ...filters, year: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Years</option>
                  {generateYearOptions().map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Month
                </label>
                <select
                  value={filters.month}
                  onChange={(e) => setFilters({ ...filters, month: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Months</option>
                  {generateMonthOptions().map(month => (
                    <option key={month.value} value={month.value}>{month.label}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <button
                  onClick={clearFilters}
                  className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center space-x-2"
                >
                  <Filter className="w-4 h-4" />
                  <span>Clear Filters</span>
                </button>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Summary */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-800">
                    {activeTab === 'voucher' ? 'Total Voucher Amount' : 'Total Travel Expenses'}
                  </p>
                  <p className="text-2xl font-bold text-blue-900">₹{totalAmount.toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-blue-800">Records Found</p>
                  <p className="text-xl font-semibold text-blue-900">{filteredPayments.length}</p>
                </div>
              </div>
            </div>

            {/* Table */}
            {filteredPayments.length === 0 ? (
              <div className="text-center py-12">
                {activeTab === 'voucher' ? (
                  <Receipt className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                ) : (
                  <Plane className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                )}
                <h3 className="text-lg font-medium text-gray-800 mb-2">
                  No {activeTab === 'voucher' ? 'Vouchers' : 'Travel Expenses'} Found
                </h3>
                <p className="text-gray-600">
                  {filters.employee || filters.year || filters.month 
                    ? 'Try adjusting your filters' 
                    : `No ${activeTab} records available yet`}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Employee Name</th>
                      {activeTab === 'travel' && (
                        <>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">From</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">To</th>
                        </>
                      )}
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Amount</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Receipt</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPayments
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .map((payment) => (
                        <tr key={payment.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-4 px-4">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <span className="text-blue-600 font-medium text-xs">
                                  {getEmployeeName(payment.employeeId).split(' ').map(n => n[0]).join('').toUpperCase()}
                                </span>
                              </div>
                              <span className="font-medium text-gray-800">{getEmployeeName(payment.employeeId)}</span>
                            </div>
                          </td>
                          {activeTab === 'travel' && (
                            <>
                              <td className="py-4 px-4 text-gray-600">{payment.from || '-'}</td>
                              <td className="py-4 px-4 text-gray-600">{payment.to || '-'}</td>
                            </>
                          )}
                          <td className="py-4 px-4 font-medium text-gray-800">₹{payment.amount.toLocaleString()}</td>
                          <td className="py-4 px-4 text-gray-600">
                            {new Date(payment.date).toLocaleDateString()}
                          </td>
                          <td className="py-4 px-4">
                            <a
                              href={payment.receiptLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center space-x-1 text-blue-600 hover:text-blue-800 text-sm"
                            >
                              <ExternalLink className="w-4 h-4" />
                              <span>View</span>
                            </a>
                          </td>
                          <td className="py-4 px-4 text-gray-600 max-w-xs">
                            <div className="truncate" title={payment.description}>
                              {payment.description}
                            </div>
                          </td>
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
  );
};
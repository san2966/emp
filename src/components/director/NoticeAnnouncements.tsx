import React, { useState, useEffect } from 'react';
import { Send, Users, User, RefreshCw } from 'lucide-react';
import { useSupabaseData } from '../../hooks/useSupabaseData';
import { useRealtimeSync } from '../../hooks/useRealtimeSync';
import { useAuth } from '../../hooks/useAuth';

export const NoticeAnnouncements: React.FC = () => {
  const { user } = useAuth();
  const { getEmployees, getNotices, addNotice } = useSupabaseData();
  const { triggerRefresh } = useRealtimeSync();
  const [employees, setEmployees] = useState<any[]>([]);
  const [notices, setNotices] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'notice' | 'announcement'>('notice');
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeDescription, setNoticeDescription] = useState('');
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementDescription, setAnnouncementDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    loadData();

    // Set up real-time listeners
    const handleEmployeesUpdate = () => loadEmployees();
    const handleNoticesUpdate = () => loadNotices();
    const handleGeneralRefresh = () => refreshData();

    window.addEventListener('employees_updated', handleEmployeesUpdate);
    window.addEventListener('notices_updated', handleNoticesUpdate);
    window.addEventListener('supabase_refresh', handleGeneralRefresh);

    // Auto-refresh every 15 seconds
    const interval = setInterval(() => {
      refreshData();
    }, 15000);

    return () => {
      window.removeEventListener('employees_updated', handleEmployeesUpdate);
      window.removeEventListener('notices_updated', handleNoticesUpdate);
      window.removeEventListener('supabase_refresh', handleGeneralRefresh);
      clearInterval(interval);
    };
  }, []);

  const loadData = async () => {
    try {
      await Promise.all([loadEmployees(), loadNotices()]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadEmployees = async () => {
    try {
      const data = await getEmployees();
      if (data) {
        setEmployees(data.map((emp: any) => ({
          id: emp.id,
          employeeName: emp.employee_name,
          designation: emp.designation,
          email: emp.email
        })));
      }
    } catch (error) {
      console.error('Error loading employees:', error);
    }
  };

  const loadNotices = async () => {
    try {
      const data = await getNotices();
      if (data) {
        setNotices(data);
      }
    } catch (error) {
      console.error('Error loading notices:', error);
    }
  };

  const refreshData = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleEmployeeSelection = (employeeId: string) => {
    setSelectedEmployees(prev => 
      prev.includes(employeeId) 
        ? prev.filter(id => id !== employeeId)
        : [...prev, employeeId]
    );
  };

  const selectAllEmployees = () => {
    setSelectedEmployees(employees.map(emp => emp.id));
  };

  const clearSelection = () => {
    setSelectedEmployees([]);
  };

  const handleSendNotice = async () => {
    if (!noticeTitle.trim() || !noticeDescription.trim() || selectedEmployees.length === 0) return;

    setSending(true);
    try {
      const noticeData = {
        type: 'notice',
        title: noticeTitle,
        description: noticeDescription,
        targetEmployees: selectedEmployees,
        createdBy: user?.username || 'director'
      };

      await addNotice(noticeData);
      await loadNotices();
      setNoticeTitle('');
      setNoticeDescription('');
      setSelectedEmployees([]);
      triggerRefresh('notices');
    } catch (error) {
      console.error('Error sending notice:', error);
      alert('Failed to send notice. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleSendAnnouncement = async () => {
    if (!announcementTitle.trim() || !announcementDescription.trim()) return;

    setSending(true);
    try {
      const announcementData = {
        type: 'announcement',
        title: announcementTitle,
        description: announcementDescription,
        targetEmployees: employees.map(emp => emp.id),
        createdBy: user?.username || 'director'
      };

      await addNotice(announcementData);
      await loadNotices();
      setAnnouncementTitle('');
      setAnnouncementDescription('');
      triggerRefresh('notices');
    } catch (error) {
      console.error('Error sending announcement:', error);
      alert('Failed to send announcement. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const recentNotices = notices
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 10);

  if (loading) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6">
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-600 mt-4">Loading data...</p>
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* New Notice Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">New Notice</h2>
                  <p className="text-gray-600 mt-2">Send notices and announcements to employees</p>
                </div>
                <button
                  onClick={refreshData}
                  disabled={refreshing}
                  className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                  <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
                </button>
              </div>
            </div>

            <div className="p-6">
              {/* Tab Selection */}
              <div className="flex space-x-1 bg-gray-100 rounded-lg p-1 mb-6">
                <button
                  onClick={() => setActiveTab('notice')}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                    activeTab === 'notice'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  <User className="w-4 h-4 inline mr-2" />
                  Notice
                </button>
                <button
                  onClick={() => setActiveTab('announcement')}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                    activeTab === 'announcement'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  <Users className="w-4 h-4 inline mr-2" />
                  Announcement
                </button>
              </div>

              {activeTab === 'notice' ? (
                <div className="space-y-4">
                  {/* Notice Title */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Notice Title
                    </label>
                    <input
                      type="text"
                      value={noticeTitle}
                      onChange={(e) => setNoticeTitle(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter notice title..."
                    />
                  </div>

                  {/* Employee Selection */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="block text-sm font-medium text-gray-700">
                        Select Employees
                      </label>
                      <div className="space-x-2">
                        <button
                          onClick={selectAllEmployees}
                          className="text-xs text-blue-600 hover:text-blue-800"
                        >
                          Select All
                        </button>
                        <button
                          onClick={clearSelection}
                          className="text-xs text-gray-600 hover:text-gray-800"
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                    
                    <div className="max-h-48 overflow-y-auto border border-gray-300 rounded-lg p-3 space-y-2">
                      {employees.length === 0 ? (
                        <p className="text-gray-500 text-sm">No employees found</p>
                      ) : (
                        employees.map(employee => (
                          <label key={employee.id} className="flex items-center space-x-3">
                            <input
                              type="checkbox"
                              checked={selectedEmployees.includes(employee.id)}
                              onChange={() => handleEmployeeSelection(employee.id)}
                              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700">
                              {employee.employeeName} - {employee.designation}
                            </span>
                          </label>
                        ))
                      )}
                    </div>
                    
                    {selectedEmployees.length > 0 && (
                      <p className="text-xs text-gray-600 mt-2">
                        {selectedEmployees.length} employee(s) selected
                      </p>
                    )}
                  </div>

                  {/* Notice Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Notice Description
                    </label>
                    <textarea
                      value={noticeDescription}
                      onChange={(e) => setNoticeDescription(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      rows={6}
                      placeholder="Enter notice content..."
                    />
                  </div>

                  <button
                    onClick={handleSendNotice}
                    disabled={!noticeTitle.trim() || !noticeDescription.trim() || selectedEmployees.length === 0 || sending}
                    className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>{sending ? 'Sending...' : 'Send Notice'}</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Announcement Title */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Announcement Title
                    </label>
                    <input
                      type="text"
                      value={announcementTitle}
                      onChange={(e) => setAnnouncementTitle(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter announcement title..."
                    />
                  </div>

                  {/* Announcement Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Announcement Description
                    </label>
                    <textarea
                      value={announcementDescription}
                      onChange={(e) => setAnnouncementDescription(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      rows={6}
                      placeholder="Enter announcement content..."
                    />
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-sm text-blue-800">
                      <Users className="w-4 h-4 inline mr-1" />
                      This announcement will be sent to all employees ({employees.length} employees)
                    </p>
                  </div>

                  <button
                    onClick={handleSendAnnouncement}
                    disabled={!announcementTitle.trim() || !announcementDescription.trim() || sending}
                    className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>{sending ? 'Sending...' : 'Send Announcement'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Previous Notices Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800">Previous Notices</h2>
              <p className="text-gray-600 mt-2">History of sent notices and announcements</p>
            </div>

            <div className="p-6">
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {recentNotices.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No notices sent yet</p>
                ) : (
                  recentNotices.map(notice => (
                    <div key={notice.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            notice.type === 'announcement' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {notice.type.toUpperCase()}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(notice.created_at).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      
                      <h4 className="font-medium text-gray-800 mb-2">{notice.title}</h4>
                      <p className="text-sm text-gray-800 mb-2">{notice.description}</p>
                      
                      <div className="text-xs text-gray-600">
                        {notice.type === 'announcement' ? (
                          <span>Sent to all employees ({employees.length})</span>
                        ) : (
                          <span>Sent to {notice.target_employees?.length || 0} employee(s)</span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
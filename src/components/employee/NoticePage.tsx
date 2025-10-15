import React, { useState, useEffect } from 'react';
import { Bell, Calendar, AlertCircle, Info, CheckCircle, Clock, Users } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useSupabaseData } from '../../hooks/useSupabaseData';
import { useRealtimeSync } from '../../hooks/useRealtimeSync';

interface Notice {
  id: string;
  title: string;
  description: string;
  type: 'notice' | 'announcement';
  date: string;
  read: boolean;
  priority: 'low' | 'medium' | 'high';
  createdBy: string;
}

export const NoticePage: React.FC = () => {
  const { user } = useAuth();
  const { getNotices } = useSupabaseData();
  const { triggerRefresh } = useRealtimeSync();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'urgent'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadNotices();
      
      // Set up real-time listeners
      const handleNoticesUpdate = () => loadNotices();
      const handleGeneralRefresh = () => loadNotices();

      window.addEventListener('notices_updated', handleNoticesUpdate);
      window.addEventListener('supabase_refresh', handleGeneralRefresh);

      // Set up auto-refresh every 10 seconds for new notices
      const interval = setInterval(() => {
        loadNotices();
      }, 10000);

      return () => {
        window.removeEventListener('notices_updated', handleNoticesUpdate);
        window.removeEventListener('supabase_refresh', handleGeneralRefresh);
        clearInterval(interval);
      };
    }
  }, [user]);

  const loadNotices = async () => {
    if (!user) return;
    try {
      const data = await getNotices();
      if (data) {
        const employeeNotices = data
          .filter((notice: any) => 
            notice.type === 'announcement' || 
            (notice.type === 'notice' && notice.target_employees.includes(user.id))
          )
          .map((notice: any) => ({
            id: notice.id,
            title: notice.title,
            description: notice.description,
            type: notice.type as 'notice' | 'announcement',
            date: notice.created_at,
            read: false,
            priority: 'medium' as 'low' | 'medium' | 'high',
            createdBy: notice.created_by
          }));
        setNotices(employeeNotices);
      }
    } catch (error) {
      console.error('Error loading notices:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = (id: string) => {
    setNotices(notices.map(notice => 
      notice.id === id ? { ...notice, read: true } : notice
    ));
  };

  const getNoticeIcon = (type: string) => {
    switch (type) {
      case 'announcement':
        return <Users className="w-5 h-5 text-green-600" />;
      case 'notice':
        return <Bell className="w-5 h-5 text-blue-600" />;
      default:
        return <Info className="w-5 h-5 text-gray-600" />;
    }
  };

  const getNoticeColor = (type: string) => {
    switch (type) {
      case 'announcement':
        return 'border-l-green-500 bg-green-50';
      case 'notice':
        return 'border-l-blue-500 bg-blue-50';
      default:
        return 'border-l-gray-500 bg-gray-50';
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredNotices = notices.filter(notice => {
    switch (filter) {
      case 'unread':
        return !notice.read;
      case 'urgent':
        return notice.priority === 'high';
      default:
        return true;
    }
  });

  const unreadCount = notices.filter(n => !n.read).length;

  if (loading) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6">
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-600 mt-4">Loading notices...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Bell className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">Notices & Announcements</h1>
        </div>
        <p className="text-gray-600">Stay updated with important company announcements</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Notices</p>
              <p className="text-2xl font-bold text-gray-900">{notices.length}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <Bell className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Unread</p>
              <p className="text-2xl font-bold text-orange-600">{unreadCount}</p>
            </div>
            <div className="p-3 bg-orange-100 rounded-lg">
              <Clock className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Announcements</p>
              <p className="text-2xl font-bold text-green-600">
                {notices.filter(n => n.type === 'announcement').length}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <Users className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-semibold text-gray-900">Filter Notices</h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setFilter('all')}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                  filter === 'all'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilter('unread')}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                  filter === 'unread'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Unread ({unreadCount})
              </button>
            </div>
          </div>
        </div>

        {/* Notices List */}
        <div className="p-6">
          <div className="space-y-4">
            {filteredNotices.map((notice) => (
              <div
                key={notice.id}
                className={`border-l-4 rounded-lg p-6 transition-all hover:shadow-md ${getNoticeColor(notice.type)} ${
                  !notice.read ? 'ring-2 ring-blue-200' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {getNoticeIcon(notice.type)}
                    <h3 className={`text-lg font-semibold ${!notice.read ? 'text-gray-900' : 'text-gray-700'}`}>
                      {notice.title}
                    </h3>
                    {!notice.read && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        New
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getPriorityBadge(notice.priority)}`}>
                      {notice.priority}
                    </span>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Calendar className="w-4 h-4" />
                      {new Date(notice.date).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                
                <p className="text-gray-700 mb-4 leading-relaxed">
                  {notice.description}
                </p>
                
                {!notice.read && (
                  <button
                    onClick={() => markAsRead(notice.id)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 bg-blue-100 rounded-lg hover:bg-blue-200 transition-colors"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Mark as Read
                  </button>
                )}
              </div>
            ))}
          </div>
          
          {filteredNotices.length === 0 && (
            <div className="text-center py-12">
              <Bell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No notices found</h3>
              <p className="text-gray-600">
                {filter === 'unread' 
                  ? "You're all caught up! No unread notices."
                  : "No notices available."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
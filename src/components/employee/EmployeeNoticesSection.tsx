import React, { useState, useEffect } from 'react';
import { Bell, Users } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { noticeService } from '../../services/database';

interface Notice {
  id: string;
  type: 'notice' | 'announcement';
  title: string;
  description: string;
  targetEmployees: string[];
  createdBy: string;
  createdAt: string;
}

export const EmployeeNoticesSection: React.FC = () => {
  const { user } = useAuth();
  const [notices, setNotices] = useState<Notice[]>([]);

  useEffect(() => {
    if (user) {
      loadNotices();
      // Check for new notices every 15 seconds for real-time updates
      const interval = setInterval(loadNotices, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const loadNotices = async () => {
    if (!user) return;
    const { data, error } = await noticeService.getAll();
    if (!error && data) {
      const employeeNotices = data
        .filter(notice => 
          notice.type === 'announcement' || 
          (notice.type === 'notice' && notice.target_employees.includes(user.id))
        )
        .map(notice => ({
          id: notice.id,
          type: notice.type as 'notice' | 'announcement',
          title: notice.title,
          description: notice.description,
          targetEmployees: notice.target_employees,
          createdBy: notice.created_by,
          createdAt: notice.created_at
        }));
      
      // Check for new notices and show popup
      const newNotices = employeeNotices.filter(notice => {
        const noticeDate = new Date(notice.createdAt);
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
        return noticeDate > fiveMinutesAgo;
      });

      if (newNotices.length > 0) {
        newNotices.forEach(notice => {
          setTimeout(() => {
            alert(`New ${notice.type}: ${notice.title}\n\n${notice.description}`);
          }, 1000);
        });
      }

      setNotices(employeeNotices);
    }
  };

  const recentNotices = notices
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  return (
    <div className="space-y-4 h-64 flex flex-col">
      <div className="flex-1 overflow-y-auto space-y-2">
        {recentNotices.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-4">No notices or announcements</p>
        ) : (
          recentNotices.map(notice => (
            <div key={notice.id} className="p-3 bg-purple-50 rounded-lg border border-purple-200">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center space-x-2">
                  {notice.type === 'announcement' ? (
                    <Users className="w-4 h-4 text-purple-600" />
                  ) : (
                    <Bell className="w-4 h-4 text-purple-600" />
                  )}
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    notice.type === 'announcement' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {notice.type.toUpperCase()}
                  </span>
                </div>
                <span className="text-xs text-gray-500">
                  {new Date(notice.createdAt).toLocaleDateString()}
                </span>
              </div>
              <h4 className="font-medium text-gray-800 text-sm mb-1">{notice.title}</h4>
              <p className="text-xs text-gray-600">{notice.description}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
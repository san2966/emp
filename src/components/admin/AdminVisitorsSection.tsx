import React, { useState, useEffect } from 'react';
import { UserCheck, Phone, Building2 } from 'lucide-react';

interface Visitor {
  id: string;
  visitorName: string;
  mobileNumber: string;
  organization: string;
  whomToMeet: string;
  purposeOfMeet: string;
  date: string;
  createdAt: string;
}

export const AdminVisitorsSection: React.FC = () => {
  const [visitors, setVisitors] = useState<Visitor[]>([]);

  useEffect(() => {
    // Load visitors from localStorage
    const storedVisitors = localStorage.getItem('admin_visitors');
    if (storedVisitors) {
      setVisitors(JSON.parse(storedVisitors));
    }
  }, []);

  const recentVisitors = visitors
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  return (
    <div className="space-y-4 h-64 flex flex-col">
      <div className="flex-1 overflow-y-auto space-y-2">
        {recentVisitors.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-4">No recent visitors</p>
        ) : (
          recentVisitors.map(visitor => (
            <div key={visitor.id} className="p-3 bg-gray-50 rounded-lg">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <UserCheck className="w-4 h-4 text-purple-600" />
                    <h4 className="font-medium text-gray-800 text-sm">{visitor.visitorName}</h4>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2 text-xs text-gray-600">
                      <Phone className="w-3 h-3" />
                      <span>{visitor.mobileNumber}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-xs text-gray-600">
                      <Building2 className="w-3 h-3" />
                      <span>{visitor.organization}</span>
                    </div>
                    <p className="text-xs text-gray-500">
                      To meet: {visitor.whomToMeet}
                    </p>
                  </div>
                </div>
                <div className="text-xs text-gray-500">
                  {new Date(visitor.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
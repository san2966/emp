import React, { useState, useEffect } from 'react';
import { CheckSquare, Clock } from 'lucide-react';

interface AdminTask {
  id: string;
  employeeId: string;
  employeeName: string;
  subject: string;
  description: string;
  status: 'in-progress' | 'completed' | 'failed';
  assignedAt: string;
  completedAt?: string;
}

export const AdminTasksSection: React.FC = () => {
  const [tasks, setTasks] = useState<AdminTask[]>([]);

  useEffect(() => {
    // Load tasks from localStorage
    const storedTasks = localStorage.getItem('tasks');
    const employees = localStorage.getItem('employees');
    
    if (storedTasks && employees) {
      const tasksData = JSON.parse(storedTasks);
      const employeesData = JSON.parse(employees);
      
      const tasksWithNames = tasksData.map((task: any) => {
        const employee = employeesData.find((emp: any) => emp.id === task.employeeId);
        return {
          ...task,
          employeeName: employee ? employee.employeeName : 'Unknown Employee'
        };
      });
      
      setTasks(tasksWithNames);
    }
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckSquare className="w-4 h-4 text-green-600" />;
      default:
        return <Clock className="w-4 h-4 text-yellow-600" />;
    }
  };

  const recentTasks = tasks
    .sort((a, b) => new Date(b.assignedAt).getTime() - new Date(a.assignedAt).getTime())
    .slice(0, 3);

  return (
    <div className="space-y-4 h-64 flex flex-col">
      <div className="flex-1 overflow-y-auto space-y-2">
        {recentTasks.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-4">No tasks assigned yet</p>
        ) : (
          recentTasks.map(task => (
            <div key={task.id} className="p-3 bg-gray-50 rounded-lg">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    {getStatusIcon(task.status)}
                    <h4 className="font-medium text-gray-800 text-sm">{task.subject}</h4>
                  </div>
                  <p className="text-xs text-gray-600 mb-1">To: {task.employeeName}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(task.assignedAt).toLocaleDateString()}
                  </p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  task.status === 'completed' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {task.status.replace('-', ' ').toUpperCase()}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
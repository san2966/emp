import React, { useState, useEffect } from 'react';
import { CheckCircle, Clock } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { taskService } from '../../services/database';
import { Task } from '../../types';

export const EmployeeTasksSection: React.FC = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  useEffect(() => {
    if (user) {
      loadTasks();
      
      // Set up auto-refresh every 10 seconds for real-time updates
      const interval = setInterval(() => {
        loadTasks();
      }, 10000);

      return () => clearInterval(interval);
    }
  }, [user]);

  const loadTasks = async () => {
    if (!user) return;
    const { data, error } = await taskService.getAll();
    if (!error && data) {
      const employeeTasks = data
        .filter(task => task.employee_id === user.id)
        .map(task => ({
          id: task.id,
          employeeId: task.employee_id,
          subject: task.subject,
          description: task.description,
          status: task.status as 'in-progress' | 'completed' | 'failed',
          assignedBy: task.assigned_by,
          assignedAt: task.assigned_at,
          completedAt: task.completed_at
        }));
      setTasks(employeeTasks);
    }
  };

  const handleCompleteTask = async (taskId: string) => {
    const { error } = await taskService.update(taskId, {
      status: 'completed',
      completedAt: new Date().toISOString()
    });
    if (!error) {
      await loadTasks();
    }
  };

  const getStatusIcon = (status: Task['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      default:
        return <Clock className="w-4 h-4 text-yellow-600" />;
    }
  };

  const getStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const recentTask = tasks.length > 0 ? tasks[tasks.length - 1] : null;
  const displayTask = selectedTask || recentTask;

  return (
    <div className="space-y-4 h-64 flex flex-col">
      {/* Current Task Display */}
      {displayTask && (
        <div className="p-4 bg-green-50 rounded-lg border border-green-200 flex-1">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <h4 className="font-medium text-gray-800 text-sm">{displayTask.subject}</h4>
              <div className="flex items-center space-x-2 mt-1">
                {getStatusIcon(displayTask.status)}
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(displayTask.status)}`}>
                  {displayTask.status.replace('-', ' ').toUpperCase()}
                </span>
              </div>
            </div>
            {displayTask.status === 'in-progress' && (
              <button
                onClick={() => handleCompleteTask(displayTask.id)}
                className="px-3 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700 transition-colors"
              >
                Complete
              </button>
            )}
          </div>
          <p className="text-xs text-gray-600 mb-2 overflow-y-auto max-h-16">{displayTask.description}</p>
          <p className="text-xs text-gray-500">
            Assigned: {new Date(displayTask.assignedAt).toLocaleDateString()}
          </p>
        </div>
      )}

      {/* Tasks List */}
      {tasks.length > 1 && (
        <div className="space-y-2 flex-1 overflow-y-auto">
          <h5 className="text-xs font-medium text-gray-600 uppercase tracking-wide">Previous Tasks</h5>
          <div className="space-y-1">
            {tasks.slice(0, -1).reverse().map(task => (
              <button
                key={task.id}
                onClick={() => setSelectedTask(task)}
                className="w-full p-2 bg-gray-50 hover:bg-gray-100 rounded text-left text-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="font-medium text-gray-800 truncate flex-1">{task.subject}</div>
                  <div className="flex items-center space-x-1">
                    {getStatusIcon(task.status)}
                  </div>
                </div>
                <div className="text-gray-500 text-xs">
                  {new Date(task.assignedAt).toLocaleDateString()}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {tasks.length === 0 && (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-gray-500 text-sm text-center">No tasks assigned yet</p>
        </div>
      )}
    </div>
  );
};
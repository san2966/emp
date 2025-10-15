import React, { useState, useEffect } from 'react';
import { Plus, CheckCircle, Clock, CreditCard as Edit } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { taskService } from '../../services/database';
import { Task } from '../../types';
import { Modal } from '../Modal';

export const EmployeeTaskManager: React.FC = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showAddTask, setShowAddTask] = useState(false);
  const [showUpdateTask, setShowUpdateTask] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [newTask, setNewTask] = useState({
    taskName: '',
    description: ''
  });
  const [updateData, setUpdateData] = useState({
    subject: '',
    description: ''
  });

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

  const handleUpdateTask = async () => {
    if (selectedTask && updateData.subject.trim() && updateData.description.trim()) {
      const { error } = await taskService.update(selectedTask.id, {
        status: 'completed',
        completedAt: new Date().toISOString()
      });
      if (!error) {
        await loadTasks();
        setShowUpdateTask(false);
        setSelectedTask(null);
        setUpdateData({ subject: '', description: '' });
      }
    }
  };

  const handleAddTask = async () => {
    if (!user || !newTask.taskName.trim() || !newTask.description.trim()) return;

    const { error } = await taskService.create({
      employeeId: user.id,
      subject: newTask.taskName,
      description: newTask.description,
      status: 'in-progress',
      assignedBy: 'self'
    });

    if (!error) {
      await loadTasks();
      setNewTask({ taskName: '', description: '' });
      setShowAddTask(false);
    }
  };

  const getStatusIcon = (status: Task['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-600" />;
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

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Task Manager</h2>
                <p className="text-gray-600 mt-2">Manage your assigned and personal tasks</p>
              </div>
              <button
                onClick={() => setShowAddTask(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Task</span>
              </button>
            </div>
          </div>

          <div className="p-6">
            {tasks.length === 0 ? (
              <div className="text-center py-12">
                <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-800 mb-2">No Tasks Yet</h3>
                <p className="text-gray-600 mb-6">Tasks assigned by the director will appear here</p>
                <button
                  onClick={() => setShowAddTask(true)}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Create Your First Task
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {tasks
                  .sort((a, b) => new Date(b.assignedAt).getTime() - new Date(a.assignedAt).getTime())
                  .map((task) => (
                    <div key={task.id} className="border border-gray-200 rounded-lg p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            {getStatusIcon(task.status)}
                            <h3 className="font-semibold text-gray-800 text-lg">{task.subject}</h3>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                              {task.status.replace('-', ' ').toUpperCase()}
                            </span>
                          </div>
                          <p className="text-gray-600 mb-3">{task.description}</p>
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span>Assigned: {new Date(task.assignedAt).toLocaleDateString()}</span>
                            <span>By: {task.assignedBy === 'self' ? 'Self' : 'Director'}</span>
                            {task.completedAt && (
                              <span>Completed: {new Date(task.completedAt).toLocaleDateString()}</span>
                            )}
                          </div>
                        </div>

                        <div className="flex space-x-2">
                          {task.status === 'in-progress' && task.assignedBy !== 'self' && (
                            <button
                              onClick={() => {
                                setSelectedTask(task);
                                setUpdateData({ subject: task.subject, description: task.description });
                                setShowUpdateTask(true);
                              }}
                              className="px-3 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors flex items-center space-x-1"
                            >
                              <Edit className="w-4 h-4" />
                              <span>Update</span>
                            </button>
                          )}
                          
                          {task.status === 'in-progress' && (
                            <button
                              onClick={() => handleCompleteTask(task.id)}
                              className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-1"
                            >
                              <CheckCircle className="w-4 h-4" />
                              <span>Complete</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Task Modal */}
      <Modal
        isOpen={showAddTask}
        onClose={() => {
          setShowAddTask(false);
          setNewTask({ taskName: '', description: '' });
        }}
        title="Add New Task"
      >
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Task Name
            </label>
            <input
              type="text"
              value={newTask.taskName}
              onChange={(e) => setNewTask({ ...newTask, taskName: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter task name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={newTask.description}
              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={4}
              placeholder="Enter task description"
              required
            />
          </div>

          <div className="flex space-x-3">
            <button
              onClick={() => {
                setShowAddTask(false);
                setNewTask({ taskName: '', description: '' });
              }}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAddTask}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Create
            </button>
          </div>
        </div>
      </Modal>

      {/* Update Task Modal */}
      <Modal
        isOpen={showUpdateTask}
        onClose={() => {
          setShowUpdateTask(false);
          setSelectedTask(null);
          setUpdateData({ subject: '', description: '' });
        }}
        title="Update Task"
      >
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Subject
            </label>
            <input
              type="text"
              value={updateData.subject}
              onChange={(e) => setUpdateData({ ...updateData, subject: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={updateData.description}
              onChange={(e) => setUpdateData({ ...updateData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={4}
              required
            />
          </div>

          <div className="flex space-x-3">
            <button
              onClick={() => {
                setShowUpdateTask(false);
                setSelectedTask(null);
                setUpdateData({ subject: '', description: '' });
              }}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleUpdateTask}
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Complete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
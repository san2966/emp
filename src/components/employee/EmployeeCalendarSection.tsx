import React, { useState, useEffect } from 'react';
import { Plus, CreditCard as Edit, Trash2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useSupabaseData } from '../../hooks/useSupabaseData';
import { CalendarEvent } from '../../types';
import { Modal } from '../Modal';

export const EmployeeCalendarSection: React.FC = () => {
  const { user } = useAuth();
  const { getCalendarEvents, addCalendarEvent } = useSupabaseData();
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [newEvent, setNewEvent] = useState({
    title: '',
    date: '',
    time: '',
    description: ''
  });

  useEffect(() => {
    if (user) {
      loadEvents();
      
      // Auto-refresh every 30 seconds and check notifications
      const interval = setInterval(() => {
        loadEvents();
        checkNotifications();
      }, 30000);
      
      return () => clearInterval(interval);
    }
  }, [user]);

  const loadEvents = async () => {
    if (!user) return;
    try {
      const data = await getCalendarEvents(user.id);
      if (data) {
        setEvents(data.map((event: any) => ({
          id: event.id,
          title: event.title,
          date: event.event_date,
          time: event.event_time,
          description: event.description || '',
          createdAt: event.created_at
        })));
      }
    } catch (error) {
      console.error('Error loading events:', error);
    }
  };

  const checkNotifications = () => {
    const now = new Date();
    events.forEach(event => {
      const eventDateTime = new Date(`${event.date}T${event.time}`);
      const timeDiff = eventDateTime.getTime() - now.getTime();
      const minutesDiff = Math.floor(timeDiff / (1000 * 60));
      
      if (minutesDiff === 10) {
        // Show notification 10 minutes before event
        if (Notification.permission === 'granted') {
          new Notification(`Upcoming Event: ${event.title}`, {
            body: `Your event "${event.title}" starts in 10 minutes`,
            icon: '/LOGO-VMCC-1.png'
          });
        } else if (Notification.permission !== 'denied') {
          Notification.requestPermission();
        }
        
        // Also show browser alert
        alert(`Reminder: Your event "${event.title}" starts in 10 minutes!`);
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    try {
      if (editingEvent) {
        // Update logic would go here
        setEditingEvent(null);
      } else {
        await addCalendarEvent(user.id, newEvent);
        await loadEvents();
      }
    } catch (error) {
      console.error('Error saving event:', error);
      alert('Failed to save event. Please try again.');
    }

    setNewEvent({ title: '', date: '', time: '', description: '' });
    setShowAddEvent(false);
  };

  const handleEdit = (event: CalendarEvent) => {
    setNewEvent({
      title: event.title,
      date: event.date,
      time: event.time,
      description: event.description
    });
    setEditingEvent(event);
    setShowAddEvent(true);
  };

  const handleDelete = async (id: string) => {
    const { error } = await calendarService.delete(id);
    if (!error) {
      await loadEvents();
    }
  };

  const upcomingEvents = events
    .filter(event => new Date(event.date + 'T' + event.time) >= new Date())
    .sort((a, b) => new Date(a.date + 'T' + a.time).getTime() - new Date(b.date + 'T' + b.time).getTime())
    .slice(0, 3);

  return (
    <div className="space-y-4 h-64 flex flex-col">
      <button
        onClick={() => setShowAddEvent(true)}
        className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors flex items-center justify-center space-x-2 text-gray-600 hover:text-blue-600"
      >
        <Plus className="w-4 h-4" />
        <span>Add Event</span>
      </button>

      <div className="flex-1 overflow-y-auto space-y-2">
        {upcomingEvents.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-4">No upcoming events</p>
        ) : (
          upcomingEvents.map(event => (
            <div key={event.id} className="p-3 bg-gray-50 rounded-lg">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-800 text-sm">{event.title}</h4>
                  <p className="text-xs text-gray-600 mt-1">
                    {new Date(event.date).toLocaleDateString()} at {event.time}
                  </p>
                  {event.description && (
                    <p className="text-xs text-gray-600 mt-1">{event.description}</p>
                  )}
                </div>
                <div className="flex space-x-1">
                  <button
                    onClick={() => handleEdit(event)}
                    className="p-1 hover:bg-gray-200 rounded"
                  >
                    <Edit className="w-3 h-3 text-gray-500" />
                  </button>
                  <button
                    onClick={() => handleDelete(event.id)}
                    className="p-1 hover:bg-red-100 rounded"
                  >
                    <Trash2 className="w-3 h-3 text-red-500" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <Modal
        isOpen={showAddEvent}
        onClose={() => {
          setShowAddEvent(false);
          setEditingEvent(null);
          setNewEvent({ title: '', date: '', time: '', description: '' });
        }}
        title={editingEvent ? 'Edit Event' : 'Add New Event'}
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Event Title
            </label>
            <input
              type="text"
              value={newEvent.title}
              onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date
              </label>
              <input
                type="date"
                value={newEvent.date}
                onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Time
              </label>
              <input
                type="time"
                value={newEvent.time}
                onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description (Optional)
            </label>
            <textarea
              value={newEvent.description}
              onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
            />
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => {
                setShowAddEvent(false);
                setEditingEvent(null);
                setNewEvent({ title: '', date: '', time: '', description: '' });
              }}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {editingEvent ? 'Update' : 'Save'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
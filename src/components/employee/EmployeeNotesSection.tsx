import React, { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useSupabaseData } from '../../hooks/useSupabaseData';
import { useRealtimeSync } from '../../hooks/useRealtimeSync';
import { Note } from '../../types';

export const EmployeeNotesSection: React.FC = () => {
  const { user } = useAuth();
  const { getNotes, addNote, deleteNote } = useSupabaseData();
  const { triggerRefresh } = useRealtimeSync();
  const [notes, setNotes] = useState<Note[]>([]);
  const [showAddNote, setShowAddNote] = useState(false);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [newNote, setNewNote] = useState({ title: '', content: '' });

  useEffect(() => {
    if (user) {
      loadNotes();
      
      // Set up real-time listeners
      const handleNotesUpdate = () => loadNotes();
      const handleGeneralRefresh = () => loadNotes();

      window.addEventListener('notes_updated', handleNotesUpdate);
      window.addEventListener('supabase_refresh', handleGeneralRefresh);

      // Auto-refresh every 15 seconds
      const interval = setInterval(() => {
        loadNotes();
      }, 15000);

      return () => {
        window.removeEventListener('notes_updated', handleNotesUpdate);
        window.removeEventListener('supabase_refresh', handleGeneralRefresh);
        clearInterval(interval);
      };
    }
  }, [user]);

  const loadNotes = async () => {
    if (!user) return;
    try {
      const data = await getNotes(user.id);
      if (data) {
        setNotes(data.map((note: any) => ({
          id: note.id,
          title: note.title,
          content: note.content,
          createdAt: note.created_at,
          updatedAt: note.updated_at
        })));
      }
    } catch (error) {
      console.error('Error loading notes:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    if (!newNote.title.trim() || !newNote.content.trim()) return;

    try {
      await addNote(user.id, newNote);
      await loadNotes();
      triggerRefresh('notes');
      setNewNote({ title: '', content: '' });
      setShowAddNote(false);
    } catch (error) {
      console.error('Error saving note:', error);
      alert('Failed to save note. Please try again.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteNote(id);
      await loadNotes();
      triggerRefresh('notes');
      if (selectedNote?.id === id) {
        setSelectedNote(null);
      }
    } catch (error) {
      console.error('Error deleting note:', error);
      alert('Failed to delete note. Please try again.');
    }
  };

  const recentNote = notes.length > 0 ? notes[notes.length - 1] : null;
  const displayNote = selectedNote || recentNote;

  return (
    <div className="space-y-4 h-64 flex flex-col">
      <button
        onClick={() => setShowAddNote(true)}
        className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-yellow-400 hover:bg-yellow-50 transition-colors flex items-center justify-center space-x-2 text-gray-600 hover:text-yellow-600"
      >
        <Plus className="w-4 h-4" />
        <span>Add Note</span>
      </button>

      {/* Current Note Display */}
      {displayNote && (
        <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200 flex-1">
          <div className="flex items-start justify-between mb-2">
            <h4 className="font-medium text-gray-800 text-sm">{displayNote.title}</h4>
            <button
              onClick={() => handleDelete(displayNote.id)}
              className="p-1 hover:bg-red-100 rounded"
            >
              <Trash2 className="w-3 h-3 text-red-500" />
            </button>
          </div>
          <p className="text-xs text-gray-600 mb-2 overflow-y-auto max-h-20">{displayNote.content}</p>
          <p className="text-xs text-gray-500">
            {new Date(displayNote.createdAt).toLocaleDateString()}
          </p>
        </div>
      )}

      {/* Notes List */}
      {notes.length > 1 && (
        <div className="space-y-2 flex-1 overflow-y-auto">
          <h5 className="text-xs font-medium text-gray-600 uppercase tracking-wide">Previous Notes</h5>
          <div className="space-y-1">
            {notes.slice(0, -1).reverse().map(note => (
              <button
                key={note.id}
                onClick={() => setSelectedNote(note)}
                className="w-full p-2 bg-gray-50 hover:bg-gray-100 rounded text-left text-xs"
              >
                <div className="font-medium text-gray-800 truncate">{note.title}</div>
                <div className="text-gray-500 text-xs">
                  {new Date(note.createdAt).toLocaleDateString()}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Add Note Form */}
      {showAddNote && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Add New Note</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title
                </label>
                <input
                  type="text"
                  value={newNote.title}
                  onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Content
                </label>
                <textarea
                  value={newNote.content}
                  onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  rows={4}
                  required
                />
              </div>

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddNote(false);
                    setNewNote({ title: '', content: '' });
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
                >
                  Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
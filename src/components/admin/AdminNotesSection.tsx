import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Note } from '../../types';

export const AdminNotesSection: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [showAddNote, setShowAddNote] = useState(false);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [newNote, setNewNote] = useState({ title: '', content: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newNote.title.trim() || !newNote.content.trim()) return;

    const note: Note = {
      id: Date.now().toString(),
      title: newNote.title,
      content: newNote.content,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setNotes([...notes, note]);
    setNewNote({ title: '', content: '' });
    setShowAddNote(false);
    setSelectedNote(note);
  };

  const handleDelete = (id: string) => {
    setNotes(notes.filter(note => note.id !== id));
    if (selectedNote?.id === id) {
      setSelectedNote(null);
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
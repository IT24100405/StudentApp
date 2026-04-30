import React, { createContext, useState, useEffect, ReactNode } from 'react';
import apiClient from '../api/client';

export interface Note {
  _id: string;
  title: string;
  description: string;
  courseId?: string;
  userId: string;
  updatedAt: string;
  createdAt: string;
}

interface NoteContextProps {
  notes: Note[];
  isLoading: boolean;
  error: string | null;
  fetchNotes: () => Promise<void>;
  addNote: (title: string, description: string, courseId?: string) => Promise<boolean>;
  updateNote: (id: string, title: string, description: string, courseId?: string) => Promise<boolean>;
  deleteNote: (id: string) => Promise<boolean>;
}

export const NoteContext = createContext<NoteContextProps | undefined>(undefined);

export const NoteProvider = ({ children }: { children: ReactNode }) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNotes = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.get('/api/notes');
      // Set notes and sort by updatedAt descending immediately on fetch
      const fetchedNotes = response.data.sort((a: Note, b: Note) => 
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
      setNotes(fetchedNotes);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch notes');
    } finally {
      setIsLoading(false);
    }
  };

  const addNote = async (title: string, description: string, courseId?: string): Promise<boolean> => {
    try {
      const payload: any = { title, description };
      if (courseId) payload.courseId = courseId;
      
      const response = await apiClient.post('/api/notes', payload);
      setNotes((prev) => [response.data, ...prev]);
      return true;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to add note';
      setError(errorMessage);
      import('react-native').then(rn => rn.Alert.alert('Backend Error', errorMessage));
      return false;
    }
  };

  const updateNote = async (id: string, title: string, description: string, courseId?: string): Promise<boolean> => {
    try {
      const payload: any = { title, description };
      if (courseId) payload.courseId = courseId;
      
      const response = await apiClient.put(`/api/notes/${id}`, payload);
      // Update item and re-sort
      setNotes((prev) => {
        const updated = prev.map(n => (n._id === id ? response.data : n));
        return updated.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      });
      return true;
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to update note');
      return false;
    }
  };

  const deleteNote = async (id: string): Promise<boolean> => {
    try {
      await apiClient.delete(`/api/notes/${id}`);
      setNotes((prev) => prev.filter(n => n._id !== id));
      return true;
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to delete note');
      return false;
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  return (
    <NoteContext.Provider value={{ notes, isLoading, error, fetchNotes, addNote, updateNote, deleteNote }}>
      {children}
    </NoteContext.Provider>
  );
};

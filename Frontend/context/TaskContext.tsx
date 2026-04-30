import React, { createContext, useState, useEffect, ReactNode } from 'react';
import apiClient from '../api/client';

export interface Task {
  _id: string;
  title: string;
  status: 'pending' | 'completed';
  dueDate: string; // ISO String Date
  subject?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

interface TaskContextProps {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
  fetchTasks: () => Promise<void>;
  addTask: (title: string, dueDate: string, subject?: string) => Promise<boolean>;
  updateTask: (id: string, title: string, status: 'pending' | 'completed', dueDate: string, subject?: string) => Promise<boolean>;
  deleteTask: (id: string) => Promise<boolean>;
}

export const TaskContext = createContext<TaskContextProps | undefined>(undefined);

export const TaskProvider = ({ children }: { children: ReactNode }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.get('/tasks');
      const fetchedTasks = response.data;
      setTasks(fetchedTasks);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch tasks');
    } finally {
      setIsLoading(false);
    }
  };

  const addTask = async (title: string, dueDate: string, subject?: string): Promise<boolean> => {
    try {
      const payload: any = { title, dueDate, status: 'pending' };
      if (subject) payload.subject = subject;
      
      const response = await apiClient.post('/tasks', payload);
      setTasks((prev) => [response.data, ...prev]);
      return true;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to add task';
      setError(errorMessage);
      import('react-native').then(rn => rn.Alert.alert('Backend Error', errorMessage));
      return false;
    }
  };

  const updateTask = async (id: string, title: string, status: 'pending' | 'completed', dueDate: string, subject?: string): Promise<boolean> => {
    try {
      const payload: any = { title, status, dueDate };
      if (subject) payload.subject = subject;
      
      const response = await apiClient.put(`/tasks/${id}`, payload);
      setTasks((prev) => prev.map(t => (t._id === id ? response.data : t)));
      return true;
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to update task');
      return false;
    }
  };

  const deleteTask = async (id: string): Promise<boolean> => {
    try {
      await apiClient.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter(t => t._id !== id));
      return true;
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to delete task');
      return false;
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  return (
    <TaskContext.Provider value={{ tasks, isLoading, error, fetchTasks, addTask, updateTask, deleteTask }}>
      {children}
    </TaskContext.Provider>
  );
};

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import apiClient from '../api/client';

export interface Course {
  _id: string;
  courseName: string;
  semester: string;
  userId: string;
}

interface CourseContextProps {
  courses: Course[];
  isLoading: boolean;
  error: string | null;
  fetchCourses: () => Promise<void>;
  addCourse: (courseName: string, semester: string) => Promise<boolean>;
  updateCourse: (id: string, courseName: string, semester: string) => Promise<boolean>;
  deleteCourse: (id: string) => Promise<boolean>;
}

export const CourseContext = createContext<CourseContextProps | undefined>(undefined);

export const CourseProvider = ({ children }: { children: ReactNode }) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCourses = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.get('/api/courses');
      setCourses(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch courses');
    } finally {
      setIsLoading(false);
    }
  };

  const addCourse = async (courseName: string, semester: string): Promise<boolean> => {
    try {
      const response = await apiClient.post('/api/courses', { courseName, semester });
      setCourses((prev) => [...prev, response.data]);
      return true;
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to add course');
      return false;
    }
  };

  const updateCourse = async (id: string, courseName: string, semester: string): Promise<boolean> => {
    try {
      const response = await apiClient.put(`/api/courses/${id}`, { courseName, semester });
      setCourses((prev) => prev.map(c => (c._id === id ? response.data : c)));
      return true;
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to update course');
      return false;
    }
  };

  const deleteCourse = async (id: string): Promise<boolean> => {
    try {
      await apiClient.delete(`/api/courses/${id}`);
      setCourses((prev) => prev.filter(c => c._id !== id));
      return true;
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to delete course');
      return false;
    }
  };

  useEffect(() => {
    // Initial fetch, assuming the api client has token interception handled
    fetchCourses();
  }, []);

  return (
    <CourseContext.Provider value={{ courses, isLoading, error, fetchCourses, addCourse, updateCourse, deleteCourse }}>
      {children}
    </CourseContext.Provider>
  );
};

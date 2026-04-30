import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, TextInput, Platform, KeyboardAvoidingView, Modal, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TaskContext, Task } from '../context/TaskContext';

export default function TasksScreen() {
  const router = useRouter();
  const taskContext = useContext(TaskContext);
  
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editTaskId, setEditTaskId] = useState<string | null>(null);
  
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDuration, setNewTaskDuration] = useState(''); // in hours
  const [newTaskSubject, setNewTaskSubject] = useState('');

  useEffect(() => {
    const enforceLogin = async () => {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        router.replace('/');
      } else {
        setIsAuthenticated(true);
      }
    };
    enforceLogin();
  }, [router]);

  // Extract variables with safe optional chaining to prevent crashes since return can't happen before hooks
  const tasks = taskContext?.tasks || [];
  const addTask = taskContext?.addTask || (async () => false);
  const updateTask = taskContext?.updateTask || (async () => false);
  const deleteTask = taskContext?.deleteTask || (async () => false);
  const taskLoading = taskContext?.isLoading || false;
  const taskError = taskContext?.error || null;

  // Safe data parsing to prevent undefined map/filter errors
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const pendingTasks = safeTasks.filter(t => t && t.status === 'pending');
  const completedTasks = safeTasks.filter(t => t && t.status === 'completed');

  const handleOpenModal = (taskToEdit: Task | null = null, defaultTitle: string = '') => {
    if (taskToEdit) {
      setEditTaskId(taskToEdit._id);
      setNewTaskTitle(taskToEdit.title);
      const diffHrs = (new Date(taskToEdit.dueDate).getTime() - Date.now()) / (1000 * 60 * 60);
      setNewTaskDuration(diffHrs > 0 ? Number(diffHrs.toFixed(2)).toString() : '');
      setNewTaskSubject(taskToEdit.subject || '');
    } else {
      setEditTaskId(null);
      setNewTaskTitle(defaultTitle);
      setNewTaskDuration('');
      setNewTaskSubject('');
    }
    setModalVisible(true);
  };

  const handleSubmitModal = async () => {
    if (!newTaskTitle.trim() || !newTaskDuration.trim()) {
      Alert.alert('Error', 'Please provide a title and duration in hours.');
      return;
    }

    const hours = parseFloat(newTaskDuration);
    if (isNaN(hours) || hours <= 0) {
      Alert.alert('Error', 'Please enter a valid number of hours.');
      return;
    }

    const dueDate = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
    
    if (editTaskId) {
      const task = tasks.find(t => t._id === editTaskId);
      if (task) {
        const success = await updateTask(editTaskId, newTaskTitle.trim(), task.status, dueDate, newTaskSubject.trim());
        if (success) {
          setModalVisible(false);
        }
      }
    } else {
      const success = await addTask(newTaskTitle.trim(), dueDate, newTaskSubject.trim());
      if (success) {
        setModalVisible(false);
        setNewTaskTitle('');
      }
    }
  };

  const handletoggleComplete = (task: Task, newStatus: 'pending' | 'completed') => {
    updateTask(task._id, task.title, newStatus, task.dueDate, task.subject);
  };

  const handleDeleteTask = (id: string) => {
    Alert.alert(
      "Delete Task", 
      "Are you sure you want to completely delete this task?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => deleteTask(id) }
      ]
    );
  };

  // Helper to nicely format the dueDate ISO string against the current time
  const formatTaskDueTime = (isoString: string) => {
    const timeDiff = new Date(isoString).getTime() - Date.now();
    if (timeDiff < 0) return 'OVERDUE';
    const rawHours = timeDiff / (1000 * 60 * 60);
    if (rawHours < 1) {
       const mins = Math.ceil(timeDiff / (1000 * 60));
       return `IN ${mins} MINS`;
    }
    if (rawHours < 24) return `IN ${Math.ceil(rawHours)} HOURS`;
    return `IN ${Math.ceil(rawHours / 24)} DAYS`;
  };

  if (!isAuthenticated) return null;

  if (!taskContext) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: '#2d2f2f', fontWeight: 'bold' }}>Loading modules...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Render fallback if API data completely fails
  if (taskError && (!tasks || tasks.length === 0)) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <MaterialIcons name="error-outline" size={48} color="#f87171" />
          <Text style={{ color: '#2d2f2f', fontWeight: 'bold', fontSize: 18, marginTop: 16 }}>Failed to load data</Text>
          <Text style={{ color: '#5c5b5b', textAlign: 'center', marginTop: 8 }}>{taskError}</Text>
          <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 24, padding: 12, backgroundColor: '#2d2f2f', borderRadius: 8 }}>
             <Text style={{ color: '#fff', fontWeight: 'bold' }}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color="#2d2f2f" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.avatarContainer}>
          <MaterialIcons name="person" size={20} color="#fdd34d" />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          
          <View style={styles.headerSection}>
            <Text style={styles.headerTitle}>Tasks to{"\n"}Master.</Text>
            <Text style={styles.headerSubtitle}>Organize your academic flow with editorial precision.</Text>
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.textInput}
              placeholder="Add New Task..."
              placeholderTextColor="#9ca3af"
              value={newTaskTitle}
              onChangeText={setNewTaskTitle}
              onSubmitEditing={() => {
                if(newTaskTitle.trim()) handleOpenModal(null, newTaskTitle);
              }}
            />
            <TouchableOpacity style={styles.addButton} onPress={() => handleOpenModal(null, newTaskTitle)}>
              <MaterialIcons name="add" size={24} color="#ffffff" />
            </TouchableOpacity>
          </View>

          <View style={styles.tasksListContainer}>
            {taskLoading && safeTasks.length === 0 ? (
              <Text style={styles.emptyText}>Loading...</Text>
            ) : pendingTasks.length === 0 ? (
              <Text style={styles.emptyText}>No pending tasks right now.</Text>
            ) : pendingTasks.map((task, idx) => (
              <View key={task?._id || `pending-${idx}`} style={styles.taskCard}>
                <TouchableOpacity onPress={() => handletoggleComplete(task, 'completed')} style={styles.circleButtonHollow}>
                </TouchableOpacity>
                <TouchableOpacity style={styles.taskInfo} onPress={() => handleOpenModal(task)}>
                  <Text style={styles.taskTitle}>{task.title}</Text>
                  <Text style={styles.taskSubtext}>
                    {formatTaskDueTime(task.dueDate)}{task.subject ? ` • ${task.subject}` : ''}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDeleteTask(task._id)} style={styles.deleteButton}>
                  <MaterialIcons name="delete" size={22} color="#f87171" />
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {completedTasks.length > 0 && (
            <View style={styles.completedSection}>
              <Text style={styles.completedHeader}>COMPLETED TASKS</Text>
              
              {completedTasks.map((task, idx) => (
                <View key={task?._id || `completed-${idx}`} style={styles.completedCard}>
                  <TouchableOpacity onPress={() => handletoggleComplete(task, 'pending')} style={styles.circleButtonFilled}>
                     <MaterialIcons name="check" size={14} color="#cca727" />
                  </TouchableOpacity>
                  <View style={styles.taskInfo}>
                    <Text style={[styles.taskTitle, styles.completedTaskTitle]}>{task.title}</Text>
                    <Text style={styles.taskSubtext}>FINISHED</Text>
                  </View>
                  <TouchableOpacity onPress={() => handleDeleteTask(task._id)} style={styles.deleteButton}>
                    <MaterialIcons name="delete" size={22} color="#c25e03" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          <View style={{ height: 100 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal visible={modalVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ width: '100%', alignItems: 'center' }}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>{editTaskId ? 'Edit Task Info' : 'New Task Details'}</Text>
              
              <Text style={styles.inputLabel}>TASK TITLE</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Read Chapter 3"
                placeholderTextColor="#9c9d9d"
                value={newTaskTitle}
                onChangeText={setNewTaskTitle}
              />
              
              <Text style={styles.inputLabel}>TIME DURATION (HOURS FROM NOW)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 2, 0.5, 24"
                placeholderTextColor="#9c9d9d"
                keyboardType="numeric"
                value={newTaskDuration}
                onChangeText={setNewTaskDuration}
              />

              <Text style={styles.inputLabel}>SUBJECT (OPTIONAL)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. MACROECONOMICS"
                placeholderTextColor="#9c9d9d"
                value={newTaskSubject}
                onChangeText={setNewTaskSubject}
              />

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setModalVisible(false)}>
                  <Text style={styles.modalCancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.modalSubmitBtn} onPress={handleSubmitModal}>
                  <Text style={styles.modalSubmitBtnText}>{editTaskId ? 'Update' : 'Add'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fdd34d',
  },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'android' ? 40 : 16,
    paddingBottom: 16,
  },
  avatarContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#2d2f2f',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  headerSection: {
    marginBottom: 32,
  },
  headerTitle: {
    fontSize: 48,
    fontWeight: '900',
    color: '#2d2f2f',
    lineHeight: 52,
    letterSpacing: -1,
    marginBottom: 16,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#5c5b5b',
    fontWeight: '500',
    lineHeight: 24,
    paddingRight: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 40,
    paddingLeft: 24,
    paddingRight: 8,
    paddingVertical: 8,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  textInput: {
    flex: 1,
    height: 50,
    fontSize: 16,
    color: '#2d2f2f',
    fontWeight: '600',
  },
  addButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#2d2f2f',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tasksListContainer: {
    marginBottom: 32,
  },
  emptyText: {
    color: '#5c5b5b',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 10,
  },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 40,
    paddingVertical: 24,
    paddingHorizontal: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 2,
  },
  circleButtonHollow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#fdd34d',
    marginRight: 20,
  },
  taskInfo: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2d2f2f',
    marginBottom: 4,
  },
  taskSubtext: {
    fontSize: 10,
    fontWeight: '800',
    color: '#9ca3af',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  completedSection: {
    marginTop: 16,
  },
  completedHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: '#cca727',
    letterSpacing: 1.5,
    marginBottom: 16,
    textTransform: 'uppercase',
  },
  completedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fdec9f',
    borderRadius: 40,
    paddingVertical: 20,
    paddingHorizontal: 24,
    marginBottom: 12,
  },
  circleButtonFilled: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fdd34d',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  completedTaskTitle: {
    textDecorationLine: 'line-through',
    color: '#655726',
  },
  deleteButton: {
    padding: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 32,
    padding: 24,
    width: '100%',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#2d2f2f',
    marginBottom: 20,
    textAlign: 'center',
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#2d2f2f',
    marginBottom: 8,
    letterSpacing: 1,
  },
  input: {
    backgroundColor: '#f0f1f1',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 52,
    marginBottom: 20,
    fontSize: 15,
    fontWeight: '600',
    color: '#2d2f2f',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
    gap: 12,
  },
  modalCancelBtn: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 20,
    backgroundColor: '#f0f1f1',
  },
  modalCancelBtnText: {
    color: '#757777',
    fontWeight: '800',
    fontSize: 14,
  },
  modalSubmitBtn: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 20,
    backgroundColor: '#fdd34d',
  },
  modalSubmitBtnText: {
    color: '#2d2f2f',
    fontWeight: '900',
    fontSize: 14,
  }
});

import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { CourseContext } from '../context/CourseContext';
import { NoteContext } from '../context/NoteContext';
import { TaskContext } from '../context/TaskContext';
import { ProgressContext } from '../context/ProgressContext';
import { formatTimeAgo } from '../utils/timeUtils';

export default function DashboardScreen() {
  const router = useRouter();
  const { signOut } = useAuth();
  
  const handleLogout = async () => {
    await signOut();
  };
  
  // Dynamic data placeholders
  const [userName, setUserName] = useState('Rebel');
  
  // Formatted date (e.g. MONDAY, OCT 23)
  const getFormattedDate = () => {
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'short', day: 'numeric' };
    const dateStr = new Date().toLocaleDateString('en-US', options).toUpperCase();
    return dateStr; // E.g. "MONDAY, OCT 23"
  };

  const streakDays = 12;
  const courseContext = useContext(CourseContext);
  const courses = courseContext?.courses.slice(0, 3) || [];

  const noteContext = useContext(NoteContext);
  const notes = noteContext?.notes.slice(0, 3) || [];

  const taskContext = useContext(TaskContext);
  const progressContext = useContext(ProgressContext);

  const pendingTasks = taskContext?.tasks.filter((t: any) => t.status === 'pending') || [];
  const soonestTask = pendingTasks.sort((a: any, b: any) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())[0];

  const progress = progressContext?.progress;
  const progressPercentage = progress ? (progress.totalTasks > 0 ? Math.round((progress.completedTasks / progress.totalTasks) * 100) : 0) : 0;
  const studyHours = progress?.studyHours || 0;

  const formatTaskDueTime = (isoString?: string) => {
    if (!isoString) return '';
    const timeDiff = new Date(isoString).getTime() - Date.now();
    if (timeDiff < 0) return 'OVERDUE';
    const rawHours = timeDiff / (1000 * 60 * 60);
    if (rawHours < 1) {
       const mins = Math.ceil(timeDiff / (1000 * 60));
       return `In ${mins} minutes`;
    }
    if (rawHours < 24) return `In ${Math.ceil(rawHours)} hours`;
    return `In ${Math.ceil(rawHours / 24)} days`;
  };


  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity>
          <MaterialIcons name="menu" size={28} color="#2d2f2f" />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>STUDY APP</Text>
        <TouchableOpacity style={styles.avatarContainer} onPress={handleLogout}>
          <MaterialIcons name="logout" size={20} color="#fdd34d" style={{ marginLeft: 2 }} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.headerSection}>
          <Text style={styles.dateText}>{getFormattedDate()}</Text>
          <Text style={styles.greetingText}>What are we getting done today ?</Text>
        </View>

        <TouchableOpacity style={styles.streakCard} onPress={() => router.push('/progress' as any)}>
          <View style={styles.streakInner}>
             <View style={styles.ongoingPill}>
               <Text style={styles.ongoingPillText}>ONGOING PROGRESS</Text>
             </View>
             
             <Text style={styles.streakNumber}>{progressPercentage}%</Text>
             <Text style={styles.streakLabel}>Completed</Text>
             
             <View style={styles.streakFooter}>
               <View style={styles.streakBars}>
                  <View style={[styles.bar, { height: 16, backgroundColor: progressPercentage > 20 ? '#d4eb3d' : '#7a8120' }]} />
                  <View style={[styles.bar, { height: 28, backgroundColor: progressPercentage > 40 ? '#d4eb3d' : '#7a8120' }]} />
                  <View style={[styles.bar, { height: 20, backgroundColor: progressPercentage > 60 ? '#d4eb3d' : '#7a8120' }]} />
                  <View style={[styles.bar, { height: 32, backgroundColor: progressPercentage > 80 ? '#d4eb3d' : '#7a8120' }]} />
                  <View style={[styles.bar, { height: 24, backgroundColor: progressPercentage === 100 ? '#d4eb3d' : '#7a8120' }]} />
               </View>
               <Text style={styles.streakSubtext}>Current tasks status:{"\n"}{progress ? `${progress.completedTasks}/${progress.totalTasks}` : '0/0'} tasks done</Text>
             </View>
          </View>
        </TouchableOpacity>

        {soonestTask ? (
          <View style={styles.taskCard}>
             <View style={styles.taskCardHeader}>
                <View style={styles.taskIconWrapper}>
                  <MaterialIcons name="assignment-late" size={20} color="#fff" />
                </View>
                <View style={styles.dueSoonPill}>
                  <Text style={styles.dueSoonText}>DUE SOON</Text>
                </View>
             </View>
             <Text style={styles.taskTitle}>{soonestTask.title}</Text>
             <View style={styles.taskTimeRow}>
                <MaterialIcons name="schedule" size={16} color="#757777" />
                <Text style={styles.taskTimeText}>{formatTaskDueTime(soonestTask.dueDate)}</Text>
             </View>
             <TouchableOpacity style={styles.openTaskBtn} onPress={() => router.push('/tasks' as any)}>
                <Text style={styles.openTaskBtnText}>OPEN TASK</Text>
             </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.taskCard}>
             <View style={[styles.taskCardHeader, { marginBottom: 4 }]}>
                <View style={[styles.taskIconWrapper, { backgroundColor: '#a3e635' }]}>
                  <MaterialIcons name="check" size={20} color="#fff" />
                </View>
                <View style={[styles.dueSoonPill, { backgroundColor: '#eefacc' }]}>
                  <Text style={[styles.dueSoonText, { color: '#568013' }]}>ALL CLEAR</Text>
                </View>
             </View>
             <Text style={[styles.taskTitle, { marginTop: 12 }]}>No Pending Tasks</Text>
             <View style={styles.taskTimeRow}>
                <Text style={styles.taskTimeText}>You're all caught up!</Text>
             </View>
             <TouchableOpacity style={styles.openTaskBtn} onPress={() => router.push('/tasks' as any)}>
                <Text style={styles.openTaskBtnText}>VIEW ALL TASKS</Text>
             </TouchableOpacity>
          </View>
        )}

        <View style={styles.studyTimeCard}>
           <View style={styles.studyIconWrapper}>
             <MaterialIcons name="timer" size={24} color="#2d2f2f" />
           </View>
           <View style={styles.studyTextCol}>
             <Text style={styles.studyHours}>{studyHours}</Text>
             <Text style={styles.studyLabel}>HOURS STUDIED THIS WEEK</Text>
           </View>
        </View>

        <View style={styles.sectionHeaderContainer}>
           <Text style={styles.sectionTitle}>Your Courses</Text>
           <TouchableOpacity onPress={() => router.push('/courses' as any)}>
             <Text style={styles.exploreMoreText}>EXPLORE MORE</Text>
           </TouchableOpacity>
        </View>

        {courses.map((course, index) => {
          const colors = ['#fdd34d', '#a3e635', '#ef4444', '#3b82f6'];
          const color = colors[index % colors.length];
          return (
          <View key={course._id} style={styles.courseItem}>
             <View style={[styles.courseColorBorder, { backgroundColor: color }]} />
             <View style={styles.courseIconPill}>
                <MaterialIcons name="school" size={22} color="#5c5b5b" />
             </View>
             <View style={styles.courseInfo}>
                <Text style={styles.courseName}>{course.courseName}</Text>
                <Text style={styles.courseStats}>Semester: {course.semester}</Text>
             </View>
          </View>
        )})}

        <View style={[styles.sectionHeaderContainer, { marginTop: 24 }]}>
           <Text style={styles.sectionTitle}>Recent Notes</Text>
           <TouchableOpacity onPress={() => router.push('/notes' as any)}>
             <Text style={styles.exploreMoreText}>VIEW ALL</Text>
           </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.notesScroll} contentContainerStyle={styles.notesScrollContent}>
           {notes.length === 0 ? (
             <Text style={{ fontSize: 13, color: '#757777' }}>No notes available yet.</Text>
           ) : notes.map(note => (
             <TouchableOpacity key={note._id} style={styles.noteCard} onPress={() => router.push('/notes' as any)}>
                <View style={styles.noteIconPill}>
                   <MaterialIcons name="description" size={22} color="#5c5b5b" />
                </View>
                <Text style={styles.noteTitle} numberOfLines={3}>{note.title}</Text>
                <View style={styles.noteFooter}>
                   <Text style={styles.noteCourse}>{note.courseId ? "RELATED COURSE LINKED" : "GENERAL NOTE"}</Text>
                   <Text style={styles.noteUpdated}>{formatTimeAgo(note.updatedAt)}</Text>
                </View>
             </TouchableOpacity>
           ))}
        </ScrollView>
        
        <View style={{ height: 100 }} />
      </ScrollView>

      <View style={styles.fab}>
         <MaterialIcons name="rocket-launch" size={24} color="#fff" />
      </View>

      <View style={styles.bottomNavContainer}>
         <TouchableOpacity style={styles.navItem} onPress={() => router.push('/courses' as any)}>
           <MaterialIcons name="school" size={22} color="#757777" />
           <Text style={styles.navLabel}>COURSES</Text>
         </TouchableOpacity>
         <TouchableOpacity style={styles.navItem} onPress={() => router.push('/notes' as any)}>
           <MaterialIcons name="article" size={22} color="#757777" />
           <Text style={styles.navLabel}>NOTES</Text>
         </TouchableOpacity>
         <TouchableOpacity style={styles.navItem} onPress={() => router.push('/resources' as any)}>
           <MaterialIcons name="inventory-2" size={22} color="#757777" />
           <Text style={styles.navLabel}>RESOURCES</Text>
         </TouchableOpacity>
         <TouchableOpacity style={styles.navItem} onPress={() => router.push('/tasks' as any)}>
           <MaterialIcons name="task-alt" size={22} color="#757777" />
           <Text style={styles.navLabel}>TASKS</Text>
         </TouchableOpacity>
         <TouchableOpacity style={styles.navItem} onPress={() => router.push('/progress' as any)}>
           <MaterialIcons name="timeline" size={22} color="#757777" />
           <Text style={styles.navLabel}>PROGRESS</Text>
         </TouchableOpacity>
         <TouchableOpacity style={styles.navItem} onPress={() => router.push('/feedback' as any)}>
           <MaterialIcons name="chat" size={22} color="#757777" />
           <Text style={styles.navLabel}>FEEDBACK</Text>
         </TouchableOpacity>
      </View>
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
  appBarTitle: {
    fontWeight: '900',
    fontSize: 16,
    color: '#2d2f2f',
    letterSpacing: 1,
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
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  headerSection: {
    marginBottom: 20,
  },
  dateText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#2d2f2f',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  greetingText: {
    fontSize: 36,
    fontWeight: '900',
    color: '#2d2f2f',
    lineHeight: 40,
    letterSpacing: -1,
  },
  streakCard: {
    backgroundColor: '#353738',
    borderRadius: 32,
    padding: 24,
    marginBottom: 16,
  },
  streakInner: {
    // Inner structure
  },
  ongoingPill: {
    backgroundColor: '#6b701c',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 16,
  },
  ongoingPillText: {
    color: '#d4eb3d',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  streakNumber: {
    color: '#ffffff',
    fontSize: 48,
    fontWeight: '900',
    lineHeight: 52,
    letterSpacing: -1,
  },
  streakLabel: {
    color: '#ffffff',
    fontSize: 44,
    fontWeight: '900',
    lineHeight: 48,
    letterSpacing: -1,
    marginBottom: 24,
  },
  streakFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  streakBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
    height: 36,
  },
  bar: {
    width: 6,
    backgroundColor: '#7a8120',
    borderRadius: 4,
  },
  streakSubtext: {
    color: '#a0a3a4',
    fontSize: 12,
    textAlign: 'right',
    maxWidth: 120,
  },
  taskCard: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 24,
    marginBottom: 16,
  },
  taskCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  taskIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ff5c4d',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dueSoonPill: {
    backgroundColor: '#ffebeb',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  dueSoonText: {
    color: '#cc3b3b',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  taskTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#2d2f2f',
    marginBottom: 12,
  },
  taskTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  taskTimeText: {
    marginLeft: 6,
    color: '#757777',
    fontWeight: '600',
    fontSize: 14,
  },
  openTaskBtn: {
    backgroundColor: '#5c5b5b',
    borderRadius: 20,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  openTaskBtnText: {
    color: '#f5f2f1',
    fontWeight: '800',
    fontSize: 13,
    letterSpacing: 1.5,
  },
  studyTimeCard: {
    backgroundColor: '#ffffff',
    borderRadius: 40,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
  },
  studyIconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#fdd34d',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  studyTextCol: {
    flex: 1,
  },
  studyHours: {
    fontSize: 28,
    fontWeight: '900',
    color: '#2d2f2f',
  },
  studyLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#5c5b5b',
    letterSpacing: 1,
  },
  sectionHeaderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#2d2f2f',
  },
  exploreMoreText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#2d2f2f',
    textDecorationLine: 'underline',
    letterSpacing: 1,
    paddingBottom: 2,
  },
  courseItem: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    position: 'relative',
    overflow: 'hidden',
  },
  courseColorBorder: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
  },
  courseIconPill: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff4cc',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    marginLeft: 8,
  },
  courseInfo: {
    flex: 1,
  },
  courseName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2d2f2f',
    marginBottom: 4,
  },
  courseStats: {
    fontSize: 12,
    color: '#757777',
    fontWeight: '500',
  },
  notesScroll: {
    marginHorizontal: -20, // To bleed edge-to-edge
  },
  notesScrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  noteCard: {
    backgroundColor: '#ffffff',
    borderRadius: 32,
    padding: 24,
    width: 220,
    height: 240,
    marginRight: 16,
  },
  noteIconPill: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f5f2f1',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  noteTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2d2f2f',
    marginBottom: 24,
    lineHeight: 24,
  },
  noteFooter: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  noteCourse: {
    fontSize: 10,
    fontWeight: '800',
    color: '#a0a3a4',
    letterSpacing: 1,
    marginBottom: 4,
  },
  noteUpdated: {
    fontSize: 12,
    color: '#757777',
  },
  fab: {
    position: 'absolute',
    bottom: 105,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2d2f2f',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  bottomNavContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    // Add safe area padding for iOS and Android system navs
    paddingBottom: Platform.OS === 'ios' ? 34 : 28,
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 55,
  },
  navItemActive: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 60,
    height: 60,
    backgroundColor: '#fdd34d',
    borderRadius: 30,
    marginTop: -20, 
  },
  navLabel: {
    fontSize: 8,
    fontWeight: '800',
    color: '#757777',
    marginTop: 4,
    letterSpacing: 0.5,
  },
  navLabelActive: {
    fontSize: 8,
    fontWeight: '900',
    color: '#2d2f2f',
    marginTop: 4,
    letterSpacing: 0.5,
  }
});

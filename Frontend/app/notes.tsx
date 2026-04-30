import React, { useState, useContext, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Modal, TextInput, Alert, Platform, KeyboardAvoidingView } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { NoteContext } from '../context/NoteContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { formatTimeAgo } from '../utils/timeUtils';

export default function NotesScreen() {
  const router = useRouter();
  const noteContext = useContext(NoteContext);
  
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  
  // Form State
  const [titleInput, setTitleInput] = useState('');
  const [descriptionInput, setDescriptionInput] = useState('');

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

  if (!isAuthenticated || !noteContext) {
    return null;
  }

  const { notes, addNote, updateNote, deleteNote, isLoading } = noteContext;

  const handleOpenAddModal = () => {
    setEditingNoteId(null);
    setTitleInput('');
    setDescriptionInput('');
    setModalVisible(true);
  };

  const handleOpenEditModal = (id: string, title: string, description: string) => {
    setEditingNoteId(id);
    setTitleInput(title);
    setDescriptionInput(description);
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    if (!titleInput.trim() || !descriptionInput.trim()) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }

    let success = false;
    if (editingNoteId) {
      success = await updateNote(editingNoteId, titleInput, descriptionInput);
    } else {
      success = await addNote(titleInput, descriptionInput);
    }

    if (success) {
      setModalVisible(false);
    } else {
      Alert.alert("Failed", "Ensure your backend server was restarted after the schema changes!");
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      "Delete Note", 
      "Are you sure you want to delete this note?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => deleteNote(id) }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color="#2d2f2f" />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>YOUR NOTES</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.headerSection}>
          <Text style={styles.greetingText}>Capture the Knowledge</Text>
          <TouchableOpacity style={styles.addButton} onPress={handleOpenAddModal}>
            <MaterialIcons name="add" size={20} color="#f5f2f1" style={{ marginRight: 8 }} />
            <Text style={styles.addButtonText}>Add New Note</Text>
          </TouchableOpacity>
        </View>

        {isLoading && notes.length === 0 ? (
          <Text style={styles.emptyText}>Loading...</Text>
        ) : notes.length === 0 ? (
          <Text style={styles.emptyText}>You haven't added any notes yet.</Text>
        ) : (
          notes.map((note) => {
            return (
              <View key={note._id} style={styles.noteItem}>
                 <View style={styles.noteColorBorder} />
                 <View style={styles.noteInfo}>
                    <Text style={styles.noteTitle} numberOfLines={1}>{note.title}</Text>
                    <Text style={styles.noteDescription} numberOfLines={2}>{note.description}</Text>
                    <Text style={styles.noteUpdated}>{formatTimeAgo(note.updatedAt)}</Text>
                 </View>
                 <View style={styles.actionButtons}>
                    <TouchableOpacity onPress={() => handleOpenEditModal(note._id, note.title, note.description)} style={styles.actionIconButton}>
                      <MaterialIcons name="edit" size={20} color="#5c5b5b" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDelete(note._id)} style={styles.actionIconButton}>
                      <MaterialIcons name="delete" size={20} color="#ef4444" />
                    </TouchableOpacity>
                 </View>
              </View>
            );
          })
        )}
        
        <View style={{ height: 100 }} />
      </ScrollView>

      <Modal visible={modalVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ width: '100%', alignItems: 'center' }}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>{editingNoteId ? 'Edit Note' : 'Add New Note'}</Text>
              
              <Text style={styles.inputLabel}>NOTE TITLE</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Krebs Cycle Summary"
                placeholderTextColor="#9c9d9d"
                value={titleInput}
                onChangeText={setTitleInput}
              />
              
              <Text style={styles.inputLabel}>DESCRIPTION</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Write your notes here..."
                placeholderTextColor="#9c9d9d"
                value={descriptionInput}
                onChangeText={setDescriptionInput}
                multiline={true}
                numberOfLines={4}
                textAlignVertical="top"
              />

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setModalVisible(false)}>
                  <Text style={styles.modalCancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.modalSubmitBtn} onPress={handleSubmit}>
                  <Text style={styles.modalSubmitBtnText}>{editingNoteId ? 'Save' : 'Add'}</Text>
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
    backgroundColor: '#f5f2f1',
  },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'android' ? 40 : 16,
    paddingBottom: 16,
    backgroundColor: '#fdd34d',
  },
  appBarTitle: {
    fontWeight: '900',
    fontSize: 16,
    color: '#2d2f2f',
    letterSpacing: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  headerSection: {
    flexDirection: 'column',
    marginBottom: 24,
  },
  greetingText: {
    fontSize: 28,
    fontWeight: '900',
    color: '#2d2f2f',
    lineHeight: 32,
    letterSpacing: -1,
    marginBottom: 16,
  },
  addButton: {
    backgroundColor: '#2d2f2f',
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },
  addButtonText: {
    color: '#fdd34d',
    fontWeight: '800',
    fontSize: 14,
    letterSpacing: 1,
  },
  emptyText: {
    fontSize: 16,
    color: '#757777',
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 40,
  },
  noteItem: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  noteColorBorder: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
    backgroundColor: '#3b82f6', // Notes signature color
  },
  noteInfo: {
    flex: 1,
    marginLeft: 6,
    paddingRight: 12,
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2d2f2f',
    marginBottom: 6,
  },
  noteDescription: {
    fontSize: 13,
    color: '#5c5b5b',
    fontWeight: '500',
    marginBottom: 12,
    lineHeight: 18,
  },
  noteUpdated: {
    fontSize: 11,
    color: '#757777',
    fontWeight: '800',
  },
  actionButtons: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionIconButton: {
    padding: 10,
    backgroundColor: '#f5f2f1',
    borderRadius: 16,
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
  textArea: {
    height: 120,
    paddingTop: 16,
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

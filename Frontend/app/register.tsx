import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, Alert, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import apiClient from '../api/client';

export default function RegisterScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handleRegister = async () => {
    let valid = true;
    setNameError('');
    setEmailError('');
    setPasswordError('');

    if (!name) {
      setNameError('Name cannot be empty');
      valid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setEmailError('Email cannot be empty');
      valid = false;
    } else if (!emailRegex.test(email)) {
      setEmailError('Invalid email format');
      valid = false;
    }

    if (!password) {
      setPasswordError('Password cannot be empty');
      valid = false;
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      valid = false;
    }

    if (!valid) return;
    
    try {
      await apiClient.post('/api/auth/register', { name, email, password });
      
      // Navigate to login after successful register
      Alert.alert("Success", "Account created successfully!", [
        { text: "OK", onPress: () => router.replace('/') }
      ]);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || "Registration failed.";
      Alert.alert("Error", errorMessage);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex1}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Top App Bar */}
          <View style={styles.appBar}>
            <View style={styles.appBarLeft}>
              <TouchableOpacity onPress={() => router.back()}>
                <MaterialIcons name="arrow-back" size={24} color="#2d2f2f" />
              </TouchableOpacity>
              <Text style={styles.appBarTitle}>Student App</Text>
            </View>
            <Text style={styles.appBarTitleRight}>ITP-37</Text>
          </View>

          {/* Hero Section */}
          <View style={styles.heroSection}>
            <View style={styles.versionPill}>
              <Text style={styles.versionText}>VERSION 2.0</Text>
            </View>
            <Text style={styles.heroHeadline}>Join the</Text>
            <View style={styles.headlineHighlight}>
              <Text style={styles.heroHeadlineHighlight}>Rebellion</Text>
            </View>
            <Text style={styles.heroSubtext}>
              Break free from clinical study habits. High-impact learning for the intellectually curious.
            </Text>
          </View>

          {/* Registration Form Card */}
          <View style={styles.cardContainer}>
            <Text style={styles.inputLabel}>FULL NAME</Text>
            <View style={[styles.inputWrapper, nameError ? styles.inputErrorBorder : null, nameError ? { marginBottom: 8 } : null]}>
              <TextInput
                style={styles.input}
                placeholder="John Doe"
                placeholderTextColor="#9c9d9d"
                value={name}
                onChangeText={(text) => { setName(text); setNameError(''); }}
              />
            </View>
            {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}

            <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
            <View style={[styles.inputWrapper, emailError ? styles.inputErrorBorder : null, emailError ? { marginBottom: 8 } : null]}>
              <TextInput
                style={styles.input}
                placeholder="hello@lumos.study"
                placeholderTextColor="#9c9d9d"
                value={email}
                onChangeText={(text) => { setEmail(text); setEmailError(''); }}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
            {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}

            <Text style={styles.inputLabel}>CREATE PASSWORD</Text>
            <View style={[styles.inputWrapper, passwordError ? styles.inputErrorBorder : null, passwordError ? { marginBottom: 8 } : null]}>
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor="#9c9d9d"
                value={password}
                onChangeText={(text) => { setPassword(text); setPasswordError(''); }}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <MaterialIcons name={showPassword ? "visibility-off" : "visibility"} size={20} color="#757777" style={styles.inputIconRight} />
              </TouchableOpacity>
            </View>
            {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}

            <TouchableOpacity style={styles.submitButton} onPress={handleRegister}>
              <Text style={styles.submitButtonText}>Create Account</Text>
              <MaterialIcons name="arrow-forward" size={20} color="#f5f2f1" style={{ marginLeft: 8 }} />
            </TouchableOpacity>

            <View style={styles.footerContainer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/')}>
                <Text style={styles.footerLink}>Login</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Bottom Social Proof */}
          <View style={styles.socialProofContainer}>
             <View style={styles.avatarRow}>
                <View style={[styles.avatar, { backgroundColor: '#4285F4', zIndex: 3 }]} />
                <View style={[styles.avatar, { backgroundColor: '#34A853', marginLeft: -12, zIndex: 2 }]} />
                <View style={[styles.avatar, { backgroundColor: '#EA4335', marginLeft: -12, zIndex: 1 }]} />
                <View style={[styles.avatarLabel, { marginLeft: -12 }]}><Text style={styles.avatarLabelText}>+12k</Text></View>
             </View>
             <Text style={styles.socialProofText}>JOIN THE 12,000+ REBELS</Text>
          </View>
          <View style={{height: 40}} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fdd34d',
  },
  flex1: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  appBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  appBarTitle: {
    fontWeight: '800',
    fontSize: 16,
    color: '#2d2f2f',
  },
  appBarTitleRight: {
    fontWeight: '900',
    fontSize: 16,
    color: '#2d2f2f',
  },
  heroSection: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 32,
  },
  versionPill: {
    backgroundColor: '#2d2f2f',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 20,
  },
  versionText: {
    color: '#fdd34d',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  heroHeadline: {
    fontSize: 56,
    fontWeight: '900',
    color: '#2d2f2f',
    letterSpacing: -1,
    lineHeight: 56,
  },
  headlineHighlight: {
    backgroundColor: '#5c5b5b',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    marginTop: -8,
    marginBottom: 16,
  },
  heroHeadlineHighlight: {
    fontSize: 56,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: -1,
    lineHeight: 64,
  },
  heroSubtext: {
    fontSize: 16,
    color: '#2d2f2f',
    opacity: 0.9,
    fontWeight: '500',
    lineHeight: 24,
    paddingRight: 20,
  },
  cardContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 40,
    marginHorizontal: 24,
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 40,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 5,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#2d2f2f',
    marginBottom: 8,
    letterSpacing: 1,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f1f1',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 56,
    marginBottom: 24,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#2d2f2f',
  },
  inputIconRight: {
    marginLeft: 12,
  },
  submitButton: {
    backgroundColor: '#5c5b5b',
    borderRadius: 28,
    height: 60,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  submitButtonText: {
    color: '#f5f2f1',
    fontSize: 16,
    fontWeight: '800',
  },
  footerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 32,
  },
  footerText: {
    color: '#5c5b5b',
    fontSize: 14,
    fontWeight: '500',
  },
  footerLink: {
    color: '#2d2f2f',
    fontSize: 14,
    fontWeight: '900',
    textDecorationLine: 'underline',
  },
  socialProofContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    marginTop: 40,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#fdd34d',
  },
  avatarLabel: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e7e8e8',
    borderWidth: 2,
    borderColor: '#fdd34d',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLabelText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#2d2f2f',
  },
  socialProofText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#2d2f2f',
    letterSpacing: 0.5,
  },
  errorText: {
    color: '#ff4d4d',
    fontSize: 12,
    marginTop: 0,
    marginBottom: 24,
    marginLeft: 16,
    fontWeight: '600',
  },
  inputErrorBorder: {
    borderColor: '#ff4d4d',
    borderWidth: 1,
  }
});

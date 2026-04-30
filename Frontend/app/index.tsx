import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, Alert, Image, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/client';

export default function LoginScreen() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');


  const handleLogin = async () => {
    let valid = true;
    setEmailError('');
    setPasswordError('');

    if (!email) {
      setEmailError('Email is required');
      valid = false;
    }
    if (!password) {
      setPasswordError('Password is required');
      valid = false;
    }

    if (!valid) return;
    
    try {
      const response = await apiClient.post('/api/auth/login', { email, password });
      
      if (response.data && response.data.token) {
        await signIn(response.data.token);
      }
    } catch (error: any) {
      console.log('Login error:', error.message);
      const errorMessage = error.response?.data?.message || 'Login failed - network error.';
      Alert.alert("Error", errorMessage);
    }
  };


  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex1}>
        
        {/* Top App Bar */}
        <View style={styles.appBar}>
          <View style={styles.appBarLeft}>
            <Text style={styles.appBarTitle}>Student App</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Editorial Image Section */}
          <View style={styles.imageWrapper}>
            <Image 
              source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCXVtOqI_v3NDmfQez95yA2Z2Fspin70a319k59tuoH2P73-XdvJYqlXdXfxR52Yy6Xd8NbB39QWmJVlG4sW2LPn8jivGSjjbAqi18CuAGLOjRhXmVoRAeZ0bqA-lblPZoWBewksPb0Pvlot1srRqMdE84ywBj7LnIlUQRMPQp_T7sreR_Ly6uT1OqSgmAzTjHA9P3yTbyUAmZeuM1HFJO4i473NnTFAE3QquTyBsYslZ-uRgvY2s9l7AmwlMPSWSp3tEjxRzIasWHl' }} 
              style={styles.heroImage} 
            />
            <View style={styles.imageOverlay} />
          </View>

          {/* Headline */}
          <View style={styles.heroSection}>
            <Text style={styles.heroHeadline}>Welcome</Text>
            <Text style={styles.heroHeadline}>Back,</Text>
            <Text style={styles.heroHeadline}>Go ahead</Text>
            <Text style={styles.heroSubtext}>Your intellectual revolution continues here.</Text>
          </View>

          {/* Login Form Container */}
          <View style={styles.cardContainer}>
            <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
            <View style={[styles.inputWrapper, emailError ? styles.inputErrorBorder : null, emailError ? { marginBottom: 8 } : null]}>
              <MaterialIcons name="mail" size={20} color="#757777" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="rebel@lumos.edu"
                placeholderTextColor="#9c9d9d"
                value={email}
                onChangeText={(text) => { setEmail(text); setEmailError(''); }}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
            {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}

            <View style={styles.passwordHeader}>
              <Text style={styles.inputLabel}>PASSWORD</Text>
              <TouchableOpacity>
                <Text style={styles.forgotPassword}>FORGOT PASSWORD?</Text>
              </TouchableOpacity>
            </View>
            
            <View style={[styles.inputWrapper, passwordError ? styles.inputErrorBorder : null, passwordError ? { marginBottom: 8 } : null]}>
              <MaterialIcons name="lock" size={20} color="#757777" style={styles.inputIcon} />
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

            <TouchableOpacity style={styles.submitButton} onPress={handleLogin}>
              <Text style={styles.submitButtonText}>LOGIN</Text>
              <MaterialIcons name="bolt" size={20} color="#f5f2f1" style={{ marginLeft: 8 }} />
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={styles.footerContainer}>
          <Text style={styles.footerText}>Don&apos;t have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/register')}>
            <Text style={styles.footerLink}>Sign Up</Text>
          </TouchableOpacity>
        </View>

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
  content: {
    paddingHorizontal: 24,
    marginTop: 8,
  },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 16,
  },
  appBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  appBarTitle: {
    fontWeight: '900',
    fontSize: 18,
    color: '#2d2f2f',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  imageWrapper: {
    width: '100%',
    height: 160,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 24,
  },
  heroImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(253, 211, 77, 0.2)', // Yellow tint gradient effect
  },
  heroSection: {
    marginBottom: 32,
  },
  heroHeadline: {
    fontSize: 48,
    fontWeight: '900',
    color: '#2d2f2f',
    lineHeight: 52,
    letterSpacing: -1,
  },
  heroSubtext: {
    fontSize: 16,
    color: '#2d2f2f',
    opacity: 0.8,
    fontWeight: '500',
    marginTop: 12,
    lineHeight: 24,
  },
  cardContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 40,
    paddingHorizontal: 28,
    paddingTop: 40,
    paddingBottom: 40,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#2d2f2f',
    marginBottom: 8,
    letterSpacing: 1.5,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f1f1',
    borderRadius: 20,
    paddingHorizontal: 16,
    height: 56,
    marginBottom: 24,
  },
  inputIcon: {
    marginRight: 12,
  },
  inputIconRight: {
    marginLeft: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#2d2f2f',
  },
  passwordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  forgotPassword: {
    fontSize: 11,
    fontWeight: '800',
    color: '#5c5b5b',
    marginBottom: 8,
    textTransform: 'uppercase',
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
    fontWeight: '900',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  footerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 40,
  },
  footerText: {
    color: '#2d2f2f',
    fontSize: 14,
    fontWeight: '500',
  },
  footerLink: {
    color: '#2d2f2f',
    fontSize: 14,
    fontWeight: '900',
    textDecorationLine: 'underline',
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
  },
});

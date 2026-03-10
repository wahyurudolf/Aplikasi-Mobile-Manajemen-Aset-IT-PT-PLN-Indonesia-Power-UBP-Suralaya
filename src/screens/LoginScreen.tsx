// src/screens/LoginScreen.tsx
import React, { useState } from 'react';
import { View, TextInput, Button, Text, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    // Validasi input dasar
    if (!email.trim() || !password.trim()) {
      Alert.alert('Perhatian', 'Mohon isi email dan password.');
      return;
    }

    setLoading(true);
    try {
      // 1. Autentikasi ke Firebase
      const userCredential = await auth().signInWithEmailAndPassword(email.trim(), password);
      const user = userCredential.user;

      if (user) {
        // 2. Tarik data dari koleksi 'users' berdasarkan UID
        const userDoc = await firestore().collection('users').doc(user.uid).get();
        
        // Cek apakah dokumen user ada di Firestore
        if (userDoc.exists()) {
          const userData = userDoc.data();
          const userRole = userData?.role || 'user'; // Default jika role tidak ada

          Alert.alert('Berhasil', `Selamat datang, login sebagai ${userRole}`);
          
          // Navigasi nantinya:
          // if (userRole === 'admin') navigation.replace('AdminDashboard');
          // else navigation.replace('UserHome');
          
        } else {
          Alert.alert('Error', 'Data profil tidak ditemukan di database (Firestore).');
        }
      }
    } catch (error: any) {
      console.log('Login Error Code:', error.code);
      
      let errorMessage = 'Gagal masuk. Silakan coba lagi.';
      
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        errorMessage = 'Email atau password salah.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Format email tidak valid.';
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Koneksi internet bermasalah.';
      }

      Alert.alert('Login Gagal', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.card}>
          <Text style={styles.title}>Asset Manager</Text>
          <Text style={styles.subtitle}>PT PLN Indonesia Power - UBP Suralaya</Text>

          <View style={styles.form}>
            <Text style={styles.label}>Email Kerja</Text>
            <TextInput
              style={styles.input}
              placeholder="nama@pln.co.id"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="********"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            {loading ? (
              <ActivityIndicator size="large" color="#005b9f" style={{ marginTop: 20 }} />
            ) : (
              <View style={styles.buttonWrapper}>
                <Button 
                  title="MASUK" 
                  onPress={handleLogin} 
                  color="#005b9f" 
                />
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 25,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#005b9f',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 30,
    color: '#666',
  },
  form: {
    marginTop: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E1E8ED',
    padding: 12,
    marginBottom: 15,
    borderRadius: 10,
    backgroundColor: '#FAFBFC',
    color: '#000',
  },
  buttonWrapper: {
    marginTop: 10,
    borderRadius: 10,
    overflow: 'hidden',
  }
});
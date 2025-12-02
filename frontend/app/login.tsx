import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../store/authStore';
import { authAPI } from '../services/api';
import { Ionicons } from '@expo/vector-icons';

export default function Login() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [loginMode, setLoginMode] = useState<'otp' | 'userid'>('otp'); // Default OTP
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [userid, setUserid] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleOTPLogin = async () => {
    if (!mobile.trim() || !otp.trim()) {
      Alert.alert('Error', 'Please enter mobile number and OTP');
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.loginWithOTP(mobile.trim(), otp.trim());
      
      if (response.success && response.token) {
        await setAuth(response.token, response.user);
        router.replace('/dashboard');
      } else {
        Alert.alert('Login Failed', response.message || 'Invalid mobile/OTP');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const handleUserIDLogin = async () => {
    if (!userid.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter userid and password');
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.login(userid.trim(), password);
      
      if (response.success && response.token) {
        await setAuth(response.token, response.user);
        router.replace('/dashboard');
      } else {
        Alert.alert('Login Failed', response.message || 'Invalid credentials');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      Alert.alert('Error', error.response?.data?.detail || 'Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>CE</Text>
          </View>
          <Text style={styles.title}>Chandana Enterprise</Text>
          <Text style={styles.subtitle}>DATAENTRY Panel</Text>
        </View>

        {/* Login Mode Toggle */}
        <View style={styles.modeToggle}>
          <TouchableOpacity
            style={[styles.modeButton, loginMode === 'otp' && styles.modeButtonActive]}
            onPress={() => setLoginMode('otp')}
          >
            <Ionicons 
              name="phone-portrait" 
              size={20} 
              color={loginMode === 'otp' ? '#fff' : '#4a69bd'} 
            />
            <Text style={[styles.modeButtonText, loginMode === 'otp' && styles.modeButtonTextActive]}>
              OTP Login
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modeButton, loginMode === 'userid' && styles.modeButtonActive]}
            onPress={() => setLoginMode('userid')}
          >
            <Ionicons 
              name="person" 
              size={20} 
              color={loginMode === 'userid' ? '#fff' : '#4a69bd'} 
            />
            <Text style={[styles.modeButtonText, loginMode === 'userid' && styles.modeButtonTextActive]}>
              UserID Login
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.form}>
          {loginMode === 'otp' ? (
            // OTP Login Form
            <>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Mobile Number</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter 10-digit mobile number"
                  value={mobile}
                  onChangeText={setMobile}
                  keyboardType="phone-pad"
                  maxLength={10}
                  editable={!loading}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>OTP</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChangeText={setOtp}
                  keyboardType="number-pad"
                  maxLength={6}
                  secureTextEntry
                  editable={!loading}
                />
              </View>

              <TouchableOpacity
                style={[styles.button, loading && styles.buttonDisabled]}
                onPress={handleOTPLogin}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Login with OTP</Text>
                )}
              </TouchableOpacity>

              <View style={styles.demoInfo}>
                <Text style={styles.demoText}>Test OTP Login:</Text>
                <Text style={styles.demoDetail}>Mobile: 1234567890</Text>
                <Text style={styles.demoDetail}>OTP: Any 6 digits</Text>
              </View>
            </>
          )}
          
          <View style={styles.developerCredit}>
            <Text style={styles.developerText}>Developed by Supravat</Text>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
            // UserID Login Form
            <>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>User ID / Mobile / Email</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter UserID, Mobile or Email"
                  value={userid}
                  onChangeText={setUserid}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Password</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                />
              </View>

              <TouchableOpacity
                style={[styles.button, loading && styles.buttonDisabled]}
                onPress={handleUserIDLogin}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Login</Text>
                )}
              </TouchableOpacity>

              <View style={styles.demoInfo}>
                <Text style={styles.demoText}>Test UserID Login:</Text>
                <Text style={styles.demoDetail}>UserID: TESTDATA</Text>
                <Text style={styles.demoDetail}>Password: test123</Text>
              </View>
            </>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e3799',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4a69bd',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  logoText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#a4b0f5',
  },
  modeToggle: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 12,
  },
  modeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#fff',
    gap: 8,
  },
  modeButtonActive: {
    backgroundColor: '#4a69bd',
  },
  modeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4a69bd',
  },
  modeButtonTextActive: {
    color: '#fff',
  },
  form: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  button: {
    backgroundColor: '#4a69bd',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  demoInfo: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#f0f4ff',
    borderRadius: 8,
  },
  demoText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1e3799',
    marginBottom: 8,
  },
  demoDetail: {
    fontSize: 12,
    color: '#4a69bd',
    marginTop: 2,
  },
  developerCredit: {
    alignItems: 'center',
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  developerText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
});

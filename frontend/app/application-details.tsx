import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { applicationsAPI, Application } from '../services/api';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';

export default function ApplicationDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadApplication = async () => {
    try {
      const response = await applicationsAPI.list();
      if (response.success && response.data) {
        const app = response.data.find((a: Application) => a.id === id);
        if (app) {
          // Check if QR is older than 50 seconds
          if (app.qr_created_at) {
            const qrAge = (new Date().getTime() - new Date(app.qr_created_at).getTime()) / 1000;
            if (qrAge > 50) {
              // Clean old QR
              await applicationsAPI.cleanQR(id);
              app.qr_file = undefined;
              app.qr_text = undefined;
              app.qr_created_at = undefined;
            }
          }
          setApplication(app);
        } else {
          Alert.alert('Error', 'Application not found');
          router.back();
        }
      }
    } catch (error) {
      console.error('Load application error:', error);
      Alert.alert('Error', 'Failed to load application details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadApplication();
    
    // Auto-refresh every 10 seconds
    const interval = setInterval(() => {
      loadApplication();
    }, 10000);

    return () => clearInterval(interval);
  }, [id]);

  const handleScanQR = () => {
    router.push({ pathname: '/qr-scanner', params: { id } });
  };

  const handleEditStatus = () => {
    router.push({ 
      pathname: '/edit-status', 
      params: { 
        id,
        name: application?.name || '',
        mobile_no: application?.mobile_no || '',
        aadhaar_no: application?.aadhaar_no || '',
        otp_value: application?.otp_value || '',
        status: application?.status || '',
        reason: application?.reason || '',
      } 
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'processing':
        return '#f39c12';
      case 'success':
        return '#27ae60';
      case 'rejected':
        return '#e74c3c';
      default:
        return '#95a5a6';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4a69bd" />
      </View>
    );
  }

  if (!application) {
    return (
      <View style={styles.container}>
        <Text>Application not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Application Details</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.statusBadgeLarge, { backgroundColor: getStatusColor(application.status) }]}>
          <Text style={styles.statusTextLarge}>{application.status.toUpperCase()}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Basic Information</Text>
          
          <View style={styles.infoRow}>
            <Text style={styles.label}>Name:</Text>
            <Text style={styles.value}>{application.name}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.label}>Mobile:</Text>
            <Text style={styles.value}>{application.mobile_no}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.label}>Aadhaar:</Text>
            <Text style={styles.value}>{application.aadhaar_no}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.label}>Retailer ID:</Text>
            <Text style={styles.value}>{application.retailername}</Text>
          </View>
          
          {application.otp_value && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>OTP:</Text>
              <Text style={styles.value}>{application.otp_value}</Text>
            </View>
          )}
          
          {application.reason && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Reason:</Text>
              <Text style={[styles.value, { color: '#e74c3c' }]}>{application.reason}</Text>
            </View>
          )}
          
          {application.updated_at && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Last Updated:</Text>
              <Text style={styles.value}>
                {format(new Date(application.updated_at), 'dd MMM yyyy, hh:mm a')}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>QR Code</Text>
          
          {application.qr_file ? (
            <View style={styles.qrContainer}>
              <Image 
                source={{ 
                  uri: application.qr_file.startsWith('http') 
                    ? application.qr_file 
                    : `https://chandanaenterprise.com/backpanel/${application.qr_file}` 
                }} 
                style={styles.qrImage} 
              />
              <Text style={styles.qrTimestamp}>
                Generated: {application.qr_created_at ? format(new Date(application.qr_created_at), 'hh:mm:ss a') : 'N/A'}
              </Text>
            </View>
          ) : (
            <View style={styles.noQr}>
              <Ionicons name="qr-code-outline" size={48} color="#ccc" />
              <Text style={styles.noQrText}>No QR code available</Text>
            </View>
          )}
        </View>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.primaryButton} onPress={handleScanQR}>
            <Ionicons name="scan" size={20} color="#fff" />
            <Text style={styles.primaryButtonText}>Scan QR Code</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.secondaryButton} onPress={handleEditStatus}>
            <Ionicons name="create" size={20} color="#4a69bd" />
            <Text style={styles.secondaryButtonText}>Edit Status</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#4a69bd',
    paddingTop: 48,
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
  },
  content: {
    padding: 16,
  },
  statusBadgeLarge: {
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 16,
  },
  statusTextLarge: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    color: '#666',
    width: 120,
    fontWeight: '500',
  },
  value: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  qrContainer: {
    alignItems: 'center',
  },
  qrImage: {
    width: 200,
    height: 200,
    marginBottom: 12,
  },
  qrTimestamp: {
    fontSize: 12,
    color: '#666',
  },
  noQr: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  noQrText: {
    fontSize: 14,
    color: '#999',
    marginTop: 12,
  },
  actions: {
    gap: 12,
    marginBottom: 24,
  },
  primaryButton: {
    backgroundColor: '#4a69bd',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#4a69bd',
    gap: 8,
  },
  secondaryButtonText: {
    color: '#4a69bd',
    fontSize: 16,
    fontWeight: '600',
  },
});

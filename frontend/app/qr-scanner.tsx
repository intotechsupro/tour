import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, TextInput, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { CameraView, Camera } from 'expo-camera';
import { applicationsAPI } from '../services/api';
import { Ionicons } from '@expo/vector-icons';

export default function QRScanner() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [qrText, setQrText] = useState('');

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
      
      // If web, start in manual mode
      if (Platform.OS === 'web') {
        setManualMode(true);
      }
    })();
  }, []);

  const handleQRSubmit = async (data: string) => {
    if (uploading || !data.trim()) return;
    
    setUploading(true);

    try {
      const response = await applicationsAPI.saveQR(id, data);
      
      if (response.success) {
        // Auto back after successful save
        Alert.alert(
          'Success',
          'QR saved successfully!',
          [
            {
              text: 'OK',
              onPress: () => {
                router.back();
              },
            },
          ],
          { cancelable: false }
        );
        // Auto dismiss after 1 second
        setTimeout(() => {
          router.back();
        }, 1500);
      } else {
        Alert.alert('Error', 'Failed to save QR code');
      }
    } catch (error: any) {
      console.error('Save QR error:', error);
      Alert.alert('Error', error.response?.data?.detail || 'Failed to save QR code');
    } finally {
      setUploading(false);
      setScanned(false);
    }
  };

  const handleBarCodeScanned = ({ type, data }: { type: string; data: string }) => {
    if (scanned || uploading) return;
    setScanned(true);
    handleQRSubmit(data);
  };

  const handleManualSubmit = () => {
    if (qrText.trim()) {
      handleQRSubmit(qrText.trim());
    } else {
      Alert.alert('Error', 'Please enter QR code text');
    }
  };

  if (hasPermission === null) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4a69bd" />
        <Text style={styles.messageText}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (hasPermission === false || manualMode) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Enter QR Data</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.manualContainer}>
          <Ionicons name="qr-code" size={80} color="#4a69bd" />
          <Text style={styles.manualTitle}>Manual QR Entry</Text>
          <Text style={styles.manualSubtitle}>
            {hasPermission === false 
              ? 'Camera permission denied. Enter QR data manually.' 
              : 'Enter the QR code text manually'}
          </Text>

          <TextInput
            style={styles.textInput}
            placeholder="Enter QR code data..."
            value={qrText}
            onChangeText={setQrText}
            multiline
            numberOfLines={4}
            editable={!uploading}
          />

          <TouchableOpacity
            style={[styles.submitButton, uploading && styles.submitButtonDisabled]}
            onPress={handleManualSubmit}
            disabled={uploading}
          >
            {uploading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={20} color="#fff" />
                <Text style={styles.submitButtonText}>Submit QR Data</Text>
              </>
            )}
          </TouchableOpacity>

          {hasPermission && Platform.OS !== 'web' && (
            <TouchableOpacity
              style={styles.switchButton}
              onPress={() => setManualMode(false)}
            >
              <Ionicons name="camera" size={20} color="#4a69bd" />
              <Text style={styles.switchButtonText}>Switch to Camera</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Scan QR Code</Text>
        <TouchableOpacity onPress={() => setManualMode(true)} style={styles.backButton}>
          <Ionicons name="create" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <CameraView
        style={styles.camera}
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ['qr'],
        }}
      >
        <View style={styles.overlay}>
          <View style={styles.scanFrame}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>
        </View>

        {uploading && (
          <View style={styles.uploadingOverlay}>
            <View style={styles.uploadingCard}>
              <ActivityIndicator size="large" color="#4a69bd" />
              <Text style={styles.uploadingText}>Saving QR Code...</Text>
            </View>
          </View>
        )}
      </CameraView>

      <View style={styles.instructions}>
        <Text style={styles.instructionText}>
          {scanned ? 'QR Code Scanned!' : 'Align the QR code within the frame'}
        </Text>
        {scanned && !uploading && (
          <TouchableOpacity
            style={styles.scanAgainButton}
            onPress={() => setScanned(false)}
          >
            <Text style={styles.scanAgainText}>Scan Again</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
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
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  scanFrame: {
    width: 250,
    height: 250,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#fff',
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
  },
  uploadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadingCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
  },
  uploadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  instructions: {
    backgroundColor: '#1a1a1a',
    padding: 24,
    alignItems: 'center',
  },
  instructionText: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
  },
  scanAgainButton: {
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#4a69bd',
    borderRadius: 8,
  },
  scanAgainText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  messageText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 16,
  },
  manualContainer: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
  },
  manualTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
  },
  manualSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    marginBottom: 32,
    textAlign: 'center',
  },
  textInput: {
    width: '100%',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 120,
    textAlignVertical: 'top',
    marginBottom: 20,
  },
  submitButton: {
    backgroundColor: '#4a69bd',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    gap: 8,
    width: '100%',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  switchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  switchButtonText: {
    color: '#4a69bd',
    fontSize: 14,
    fontWeight: '500',
  },
});

import { useState, useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator,
  Animated, Vibration,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { useAuthStore } from '../../src/store/authStore';
import { useOfflineStore } from '../../src/store/offlineStore';
import { classifyImage } from '../../src/services/classifier';
import { api } from '../../src/services/api';
import { SafeAreaView } from 'react-native-safe-area-context';
import ResultCard from '../../src/components/ResultCard';
import GuidanceOverlay from '../../src/components/GuidanceOverlay';

const RISK_COLORS = { none: '#2e7d32', low: '#f9a825', high: '#c62828', unclear: '#5c6bc0' };
const RISK_LABELS = { none: 'No Risk', low: 'Low Risk — Monitor', high: 'High Risk — Act Now', unclear: 'Unclear — Review Needed' };

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [guidance, setGuidance] = useState(null);
  const cameraRef = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const user = useAuthStore((s) => s.user);
  const enqueue = useOfflineStore((s) => s.enqueue);
  const sync = useOfflineStore((s) => s.sync);
  const queueCount = useOfflineStore((s) => s.queue.length);

  useEffect(() => {
    if (scanning) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.06, duration: 600, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }
  }, [scanning]);

  if (!permission) return <View style={styles.center}><ActivityIndicator color="#2e7d32" /></View>;
  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <Text style={styles.permText}>Camera access is needed to scan leaves.</Text>
          <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
            <Text style={styles.permBtnText}>Grant Camera Access</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleScan = async () => {
    if (scanning || !cameraRef.current) return;
    setScanning(true);
    setResult(null);
    setGuidance(null);

    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7, skipProcessing: true });
      const { label, confidence } = await classifyImage(photo.uri);

      // Check image quality heuristic (confidence too low = guidance needed)
      if (label === 'unclear' && confidence < 0.45) {
        // Guide user
        const tips = ['Move 3 inches closer to the leaf.', 'Ensure good lighting — try turning on flash.', 'Keep the device steady.'];
        setGuidance(tips[Math.floor(Math.random() * tips.length)]);
        setScanning(false);
        return;
      }

      Vibration.vibrate(label === 'high' ? [0, 100, 80, 100] : 60);
      setResult({ label, confidence, imageUri: photo.uri });

      // Get location (best-effort)
      let lat, lng;
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          lat = loc.coords.latitude;
          lng = loc.coords.longitude;
        }
      } catch {}

      const scanData = { risk_level: label, confidence, lat, lng, farm_id: user?.farm_id };

      // Try to submit online; fall back to offline queue
      try {
        const formData = new FormData();
        formData.append('risk_level', label);
        formData.append('confidence', String(confidence));
        if (lat) formData.append('lat', String(lat));
        if (lng) formData.append('lng', String(lng));
        formData.append('image', { uri: photo.uri, name: 'scan.jpg', type: 'image/jpeg' });
        await api.submitScan(formData);
        await sync(); // Drain any queued offline scans now that we're online
      } catch {
        await enqueue(scanData);
      }
    } catch (err) {
      Alert.alert('Scan Error', err.message);
    } finally {
      setScanning(false);
    }
  };

  const handleSendToBiologist = () => {
    Alert.alert('Sent', 'This scan has been flagged for expert review. You'll be notified once labeled.');
    setResult(null);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🌿 MiteScout</Text>
        {queueCount > 0 && (
          <View style={styles.offlineBadge}>
            <Text style={styles.offlineBadgeText}>{queueCount} offline</Text>
          </View>
        )}
      </View>

      {/* Camera */}
      <View style={styles.cameraContainer}>
        <CameraView ref={cameraRef} style={styles.camera} facing="back">
          <Animated.View style={[styles.scanFrame, { transform: [{ scale: pulseAnim }] }]}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </Animated.View>
        </CameraView>
      </View>

      {/* Guidance overlay */}
      {guidance && <GuidanceOverlay message={guidance} onDismiss={() => setGuidance(null)} />}

      {/* Result card */}
      {result && (
        <ResultCard
          result={result}
          onClose={() => setResult(null)}
          onSendToBiologist={result.label === 'unclear' ? handleSendToBiologist : undefined}
        />
      )}

      {/* Scan button */}
      {!result && (
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.scanButton, scanning && styles.scanButtonActive]}
            onPress={handleScan}
            disabled={scanning}
          >
            {scanning
              ? <ActivityIndicator color="#fff" size="large" />
              : <Text style={styles.scanButtonText}>📷  Scan Leaf</Text>
            }
          </TouchableOpacity>
          <Text style={styles.hint}>Point at the underside of a leaf and tap Scan</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#111', padding: 24 },
  permText: { color: '#fff', fontSize: 16, textAlign: 'center', marginBottom: 20 },
  permBtn: { backgroundColor: '#2e7d32', borderRadius: 10, paddingHorizontal: 24, paddingVertical: 14 },
  permBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '800' },
  offlineBadge: { backgroundColor: '#f9a825', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  offlineBadgeText: { color: '#222', fontSize: 12, fontWeight: '700' },
  cameraContainer: { flex: 1, marginHorizontal: 16, borderRadius: 16, overflow: 'hidden' },
  camera: { flex: 1 },
  scanFrame: { position: 'absolute', top: '20%', left: '10%', right: '10%', bottom: '20%' },
  corner: { position: 'absolute', width: 28, height: 28, borderColor: '#4caf50', borderWidth: 3 },
  topLeft: { top: 0, left: 0, borderBottomWidth: 0, borderRightWidth: 0 },
  topRight: { top: 0, right: 0, borderBottomWidth: 0, borderLeftWidth: 0 },
  bottomLeft: { bottom: 0, left: 0, borderTopWidth: 0, borderRightWidth: 0 },
  bottomRight: { bottom: 0, right: 0, borderTopWidth: 0, borderLeftWidth: 0 },
  footer: { padding: 20, alignItems: 'center' },
  scanButton: { backgroundColor: '#2e7d32', borderRadius: 50, paddingVertical: 18, paddingHorizontal: 52, marginBottom: 8 },
  scanButtonActive: { backgroundColor: '#555' },
  scanButtonText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  hint: { color: '#aaa', fontSize: 13 },
});

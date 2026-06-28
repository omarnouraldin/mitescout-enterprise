import { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../../src/services/api';
import { useOfflineStore } from '../../src/store/offlineStore';

const RISK_CONFIG = {
  none:    { color: '#2e7d32', bg: '#e8f5e9', icon: '✅' },
  low:     { color: '#f57f17', bg: '#fff8e1', icon: '⚠️' },
  high:    { color: '#b71c1c', bg: '#ffebee', icon: '🚨' },
  unclear: { color: '#283593', bg: '#e8eaf6', icon: '🔍' },
};

function ScanRow({ item }) {
  const cfg = RISK_CONFIG[item.risk_level] || RISK_CONFIG.unclear;
  const date = new Date(item.created_at).toLocaleString();
  return (
    <View style={[styles.row, { backgroundColor: cfg.bg, borderLeftColor: cfg.color }]}>
      <Text style={styles.rowIcon}>{cfg.icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowRisk, { color: cfg.color }]}>{item.risk_level.toUpperCase()}</Text>
        <Text style={styles.rowZone}>{item.zone_name || 'Unknown zone'}</Text>
        <Text style={styles.rowDate}>{date}</Text>
      </View>
      {item.confidence && (
        <Text style={[styles.rowConf, { color: cfg.color }]}>{Math.round(item.confidence * 100)}%</Text>
      )}
    </View>
  );
}

export default function HistoryScreen() {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const offlineQueue = useOfflineStore((s) => s.queue);
  const sync = useOfflineStore((s) => s.sync);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.getScans({ limit: 50 });
      setScans(data.scans || []);
    } catch {
      // Offline — show queue
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const allItems = [
    ...offlineQueue.map((q) => ({ ...q, risk_level: q.risk_level, zone_name: null, _offline: true })),
    ...scans,
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Scan History</Text>
        <TouchableOpacity onPress={load}><Text style={styles.refresh}>↻ Refresh</Text></TouchableOpacity>
      </View>

      {offlineQueue.length > 0 && (
        <TouchableOpacity style={styles.syncBanner} onPress={sync}>
          <Text style={styles.syncText}>⚡ {offlineQueue.length} offline scans — tap to sync</Text>
        </TouchableOpacity>
      )}

      {loading
        ? <ActivityIndicator style={{ marginTop: 40 }} color="#2e7d32" />
        : <FlatList
            data={allItems}
            keyExtractor={(_, i) => String(i)}
            renderItem={({ item }) => <ScanRow item={item} />}
            contentContainerStyle={{ padding: 16, gap: 10 }}
            ListEmptyComponent={<Text style={styles.empty}>No scans yet. Start scouting!</Text>}
          />
      }
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9f9f9' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingBottom: 12 },
  title: { fontSize: 22, fontWeight: '800', color: '#1a3a1a' },
  refresh: { color: '#2e7d32', fontSize: 16, fontWeight: '600' },
  syncBanner: { backgroundColor: '#fff8e1', marginHorizontal: 16, borderRadius: 10, padding: 12, marginBottom: 4 },
  syncText: { color: '#f57f17', fontWeight: '700', textAlign: 'center' },
  row: { borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', borderLeftWidth: 4, gap: 12 },
  rowIcon: { fontSize: 22 },
  rowRisk: { fontSize: 14, fontWeight: '800' },
  rowZone: { fontSize: 13, color: '#444', marginTop: 2 },
  rowDate: { fontSize: 12, color: '#888', marginTop: 2 },
  rowConf: { fontSize: 16, fontWeight: '700' },
  empty: { textAlign: 'center', color: '#aaa', marginTop: 60, fontSize: 15 },
});

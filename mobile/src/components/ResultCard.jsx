import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';

const RISK_CONFIG = {
  none:    { color: '#2e7d32', bg: '#e8f5e9', label: 'No Risk Detected', icon: '✅' },
  low:     { color: '#f57f17', bg: '#fff8e1', label: 'Low Risk — Monitor', icon: '⚠️' },
  high:    { color: '#b71c1c', bg: '#ffebee', label: 'High Risk — Act Now!', icon: '🚨' },
  unclear: { color: '#283593', bg: '#e8eaf6', label: 'Unclear — Expert Review', icon: '🔍' },
};

export default function ResultCard({ result, onClose, onSendToBiologist }) {
  const cfg = RISK_CONFIG[result.label] || RISK_CONFIG.unclear;
  const pct = Math.round((result.confidence || 0) * 100);

  return (
    <View style={[styles.card, { backgroundColor: cfg.bg, borderColor: cfg.color }]}>
      <Text style={styles.icon}>{cfg.icon}</Text>
      <Text style={[styles.label, { color: cfg.color }]}>{cfg.label}</Text>
      <Text style={styles.confidence}>Confidence: {pct}%</Text>

      <View style={styles.bar}>
        <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: cfg.color }]} />
      </View>

      <View style={styles.actions}>
        {onSendToBiologist && (
          <TouchableOpacity style={[styles.btn, { backgroundColor: cfg.color }]} onPress={onSendToBiologist}>
            <Text style={styles.btnText}>Send to Biologist</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
          <Text style={[styles.closeBtnText, { color: cfg.color }]}>Scan Again</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { position: 'absolute', bottom: 20, left: 16, right: 16, borderRadius: 16, borderWidth: 2, padding: 20, alignItems: 'center' },
  icon: { fontSize: 36, marginBottom: 8 },
  label: { fontSize: 20, fontWeight: '800', textAlign: 'center', marginBottom: 4 },
  confidence: { fontSize: 14, color: '#555', marginBottom: 10 },
  bar: { width: '100%', height: 8, backgroundColor: '#ddd', borderRadius: 4, marginBottom: 16, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  actions: { flexDirection: 'row', gap: 10 },
  btn: { borderRadius: 10, paddingHorizontal: 16, paddingVertical: 12, flex: 1 },
  btnText: { color: '#fff', fontWeight: '700', textAlign: 'center' },
  closeBtn: { borderRadius: 10, paddingHorizontal: 16, paddingVertical: 12, borderWidth: 1.5, borderColor: '#ccc', flex: 1 },
  closeBtnText: { fontWeight: '700', textAlign: 'center' },
});

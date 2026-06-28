import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function GuidanceOverlay({ message, onDismiss }) {
  return (
    <View style={styles.overlay}>
      <Text style={styles.icon}>💡</Text>
      <Text style={styles.title}>Image Unclear</Text>
      <Text style={styles.message}>{message}</Text>
      <TouchableOpacity style={styles.btn} onPress={onDismiss}>
        <Text style={styles.btnText}>Try Again</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', bottom: 20, left: 16, right: 16, backgroundColor: '#1a237e', borderRadius: 16, padding: 24, alignItems: 'center' },
  icon: { fontSize: 32, marginBottom: 8 },
  title: { color: '#fff', fontSize: 18, fontWeight: '800', marginBottom: 8 },
  message: { color: '#c5cae9', fontSize: 15, textAlign: 'center', marginBottom: 20, lineHeight: 22 },
  btn: { backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 28, paddingVertical: 12 },
  btnText: { color: '#1a237e', fontWeight: '800', fontSize: 15 },
});

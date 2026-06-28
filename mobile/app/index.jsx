import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useAuthStore } from '../src/store/authStore';

export default function Index() {
  const router = useRouter();
  const { user, token } = useAuthStore();

  useEffect(() => {
    // Small delay so the store hydrates
    const t = setTimeout(() => {
      if (token && user) {
        router.replace('/(tabs)/scan');
      } else {
        router.replace('/login');
      }
    }, 300);
    return () => clearTimeout(t);
  }, [token, user]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#4caf50" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a3a1a', justifyContent: 'center', alignItems: 'center' },
});

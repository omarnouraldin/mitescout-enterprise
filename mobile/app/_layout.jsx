import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '../src/store/authStore';
import { useOfflineStore } from '../src/store/offlineStore';
import { AppState } from 'react-native';

export default function RootLayout() {
  const init = useAuthStore((s) => s.init);
  const loadQueue = useOfflineStore((s) => s.load);
  const sync = useOfflineStore((s) => s.sync);

  useEffect(() => {
    init();
    loadQueue();

    // Sync offline queue when app comes to foreground
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') sync();
    });
    return () => sub.remove();
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}

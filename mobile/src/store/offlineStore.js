import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../services/api';

const QUEUE_KEY = 'offline_scan_queue';

export const useOfflineStore = create((set, get) => ({
  queue: [],
  syncing: false,

  load: async () => {
    const raw = await AsyncStorage.getItem(QUEUE_KEY);
    set({ queue: raw ? JSON.parse(raw) : [] });
  },

  enqueue: async (scan) => {
    const queue = [...get().queue, { ...scan, offline_id: `off_${Date.now()}`, created_at: new Date().toISOString() }];
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
    set({ queue });
  },

  sync: async () => {
    const { queue, syncing } = get();
    if (syncing || queue.length === 0) return;
    set({ syncing: true });
    try {
      await api.batchSync(queue);
      await AsyncStorage.removeItem(QUEUE_KEY);
      set({ queue: [], syncing: false });
    } catch {
      set({ syncing: false });
    }
  },

  count: () => get().queue.length,
}));

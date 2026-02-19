import { create } from "zustand";
import api from "../api/axios";

const useNotificationStore = create((set) => ({
  notifications: [],
  unread: 0,
  fetch: async () => {
    const { data } = await api.get("/notifications");
    set({ notifications: data.notifications, unread: data.unread });
  },
  markAsRead: async (id) => {
    await api.put(`/notifications/${id}/read`);
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n,
      ),
      unread: Math.max(0, state.unread - 1),
    }));
  },
  markAllAsRead: async () => {
    await api.put("/notifications/read-all");
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
      unread: 0,
    }));
  },
}));

export default useNotificationStore;

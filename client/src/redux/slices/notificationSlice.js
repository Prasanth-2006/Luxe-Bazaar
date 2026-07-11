import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getNotificationsApi, markAllReadApi } from "../../services/shopService";

export const fetchNotifications = createAsyncThunk(
  "notifications/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const res = await getNotificationsApi();
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

export const markAllNotificationsRead = createAsyncThunk(
  "notifications/markAllRead",
  async () => {
    await markAllReadApi();
  }
);

const notificationSlice = createSlice({
  name: "notifications",
  initialState: { items: [], unreadCount: 0 },
  reducers: {
    clearUnread: (state) => { state.unreadCount = 0; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.items = action.payload.notifications;
        state.unreadCount = action.payload.unreadCount;
      })
      .addCase(markAllNotificationsRead.fulfilled, (state) => {
        state.unreadCount = 0;
        state.items = state.items.map((n) => ({ ...n, read: true }));
      });
  },
});

export const { clearUnread } = notificationSlice.actions;
export default notificationSlice.reducer;

import axios from "../services/axiosInstance";

export const OrderNotificationService = {
  // Get notifications
  getOrderNotifications: async () => {
    try {
      const res = await axios.get("/me/order-notification-dashboard");
      return res.data;
    } catch (error) {
      console.error("Error in order notifications:", error);
      return null;
    }
  },

  // Mark single notification as read
  markAsReadOrderNotification: async (id: string) => {
    try {
      const res = await axios.post(`/me/order-notification/${id}/read`);
      return res.data;
    } catch (error) {
      console.error("Error in mark as read:", error);
      return null;
    }
  },

  // Mark all as read
  markAsReadAllOrderNotification: async () => {
    try {
      const res = await axios.post("/me/order-notification/read-all");
      return res.data;
    } catch (error) {
      console.error("Error in mark all read:", error);
      return null;
    }
  },

  // Clear all notifications
  clearAllOrderNotification: async () => {
    try {
      const res = await axios.delete("/me/order-notification/clear-all");
      return res.data;
    } catch (error) {
      console.error("Error in clear all notifications:", error);
      return null;
    }
  },


    dismissOrderNotification: async (id: string) => {
    try {
      const res = await axios.post(`/me/order-notification/${id}/dismiss`);
      return res.data;
    } catch (error) {
      console.error("Error in dismiss as order:", error);
      return null;
    }
  },

};

import axiosInstance from "./axiosInstance";

const DashboardService = {
  async getDashboardMetrics() {
    try {
      const res = await axiosInstance.get('/dashboard');
      return res.data;
    } catch (error) {
      console.error('Error fetching dashboard metrics:', error);
      return { success: false };
    }
  }
};

export default DashboardService;

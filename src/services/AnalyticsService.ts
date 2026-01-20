import axiosInstance from './axiosInstance';

const AnalyticsService = {
  getAnalytics: async () => {
    try {
      const response = await axiosInstance.get('/get_analytics');
      return response.data;
    } catch (error: any) {
      console.error('Analytics fetch error:', error);
      throw error;
    }
  },
};

export default AnalyticsService;

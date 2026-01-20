import axiosInstance from "../services/axiosInstance";

export const WebsiteService = {
  getWebsiteInfo: async () => {
    const response = await axiosInstance.get("/website-info");
    return response.data;
  }

};

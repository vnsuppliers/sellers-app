import axiosInstance from "./axiosInstance";

export const SupportRequestService = async () => {
    try {
        const response = await axiosInstance.get("me/suport-requests/list");
        return response.data;
    } catch (error) {
        throw error;
    }
};
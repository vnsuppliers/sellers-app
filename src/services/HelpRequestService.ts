import axiosInstance from "./axiosInstance";

export const HelpRequestService = async () => {
    try {
        const response = await axiosInstance.get("me/help-requests/list");
        return response.data;
    } catch (error) {
        throw error;
    }
};

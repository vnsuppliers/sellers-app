import axios from "../services/axiosInstance";

export const SupportService = {
  submitSupportIssue: async (formData: FormData) => {
    try {
      const response = await axios.post(
        "/me/support/issue",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error("Support service error:", error);
      return null;
    }
  },
};

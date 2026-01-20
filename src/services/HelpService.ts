import axios from "../services/axiosInstance";

export const HelpService = {
  submitHelpIssue: async (payload: {
    issue: string | null;
    description: string;
  }) => {
    try {
      const response = await axios.post(
        "/me/help/issue",
        payload
      );
      return response.data;
    } catch (error) {
      console.error("Help service error", error);
      return null;
    }
  },
  
};

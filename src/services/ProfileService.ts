import axiosInstance from "../services/axiosInstance";

export const ProfileService = {
  getProfile: async () => {
    const response = await axiosInstance.get("/profile");
    return response.data;
  },

  updateProfile: async (data: FormData) => {
    const response = await axiosInstance.post("/profile/update-profile-info", data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  removeProfilePicturs: async () => {
    const response = await axiosInstance.post('/remove_profile_picture');
    return response.data;
  },

  post_store_name: async (data: FormData) => {
        const response = await axiosInstance.post("/post_store_name", data, {
        headers: { "Content-Type": "multipart/form-data" },
        });
        return response.data;
    },

    get_store_data: async () => {
        const response = await axiosInstance.get("/get_store_data");
        return response.data;
    },

  remove_store_logo: async (payload: { id: number }) => {
    const response = await axiosInstance.post('/remove_store_logo', payload);
    return response.data;
  },


};

import axiosInstance from "../services/axiosInstance";

export const storeNameService = {


    // create or update api endpoint.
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


}
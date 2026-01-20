import axiosInstance from "./axiosInstance";

const bankService = {
  
    // create or update bank details
    addUpdateBankDetails: async (formData: any) => {
        const response = await axiosInstance.post("/add_update_bank_details", formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
        });
        return response.data;
    },

    // get bank details
    getBankDetails: async () => {
        const response = await axiosInstance.get("/get_bank_details");
        return response.data;
    },

    // remove bank document
    removeBankDocument: async (data: any) => {
    const response = await axiosInstance.post("/remove_bank_document", data);
    return response.data;
    },

};

export default bankService;

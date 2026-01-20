import axiosInstance from "./axiosInstance";

/* =========================== PRODUCT POLICY =========================== */ 
export interface ProductPolicy { 
  id: number;
  policy_title: string;
  policy_type: string;
  description: string;
  applicable_categories: string | null;
  is_mandatory: number; 
}


export const ProductService = {

  /* ===========================
     PRODUCT POLICIES
  =========================== */
  getProductPolicies: async (): Promise<ProductPolicy[]> => {
    const res = await axiosInstance.get("/me/products-policies/list");
    return res.data.data || [];
  },


};

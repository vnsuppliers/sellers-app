import axiosInstance from "./axiosInstance";

export interface ProductPayload {
  id?: string;
  category_id: string;
  name: string;
  brand?: string;
  weight: string;
  height: string;
  breadth: string;
  length: string;
  original_price: string;
  selling_price: string;
  stock_quantity?: string;
  stock_status?: string;
  product_status?: string | number;
  small_description?: string;
  description: string;
  specifications: string;
  thumbnail?: File | null;
  images?: File[];
  video?: File | null;
}


export const ProductService = {

  getProducts: async () => {
    const res = await axiosInstance.get("/products");
    return res.data.data;
  },

  getUnApprovedProducts: async()=> {
    try{
      const res = await axiosInstance.get('/un_approved_products');
      return res.data.data;
    }catch(error){
      console.log("Fetching error :", error);
      return null;
    }
  },

  getCategories: async () => {
    const res = await axiosInstance.get("/categories");
    return res.data.data;
  },

  getProductById: async (id: string) => {
    const res = await axiosInstance.get(`/products/edit_product/${id}`);
    return res.data.data;
  },

  addProduct: async (payload: ProductPayload) => {
    const formData = new FormData();

    // required/backend fields
    formData.append("category_id", payload.category_id);
    formData.append("name", payload.name);
    formData.append("weight", payload.weight);
    formData.append("height", payload.height);
    formData.append("breadth", payload.breadth);
    formData.append("length", payload.length);
    formData.append("original_price", payload.original_price);
    formData.append("selling_price", payload.selling_price);
    formData.append("description", payload.description);
    formData.append("specifications", payload.specifications);

    // optional fields
    if (payload.brand !== undefined) formData.append("brand", payload.brand as string);
    if (payload.stock_quantity !== undefined) formData.append("stock_quantity", payload.stock_quantity as string);
    if (payload.stock_status !== undefined) formData.append("stock_status", payload.stock_status as string);
    if (payload.product_status !== undefined) formData.append("product_status", String(payload.product_status));
    if (payload.small_description !== undefined) formData.append("small_description", payload.small_description as string);

    if (payload.thumbnail) formData.append("thumbnail", payload.thumbnail);
    if (payload.video) formData.append("video", payload.video);

    if (payload.images && payload.images.length) {
      payload.images.forEach((f) => formData.append("images[]", f));
    }

    const res = await axiosInstance.post("/products/update_create_products", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return res.data.data;
  },

  editProduct: async (id: string, payload: ProductPayload) => {
    const formData = new FormData();

    formData.append("id", id);
    formData.append("category_id", payload.category_id);
    formData.append("name", payload.name);
    formData.append("weight", payload.weight);
    formData.append("height", payload.height);
    formData.append("breadth", payload.breadth);
    formData.append("length", payload.length);
    formData.append("original_price", payload.original_price);
    formData.append("selling_price", payload.selling_price);
    formData.append("description", payload.description);
    formData.append("specifications", payload.specifications);

    if (payload.brand !== undefined) formData.append("brand", payload.brand as string);
    if (payload.stock_quantity !== undefined) formData.append("stock_quantity", payload.stock_quantity as string);
    if (payload.stock_status !== undefined) formData.append("stock_status", payload.stock_status as string);
    if (payload.product_status !== undefined) formData.append("product_status", String(payload.product_status));
    if (payload.small_description !== undefined) formData.append("small_description", payload.small_description as string);

    if (payload.thumbnail) formData.append("thumbnail", payload.thumbnail);
    if (payload.video) formData.append("video", payload.video);

    if (payload.images && payload.images.length) {
      payload.images.forEach((f) => formData.append("images[]", f));
    }

    const res = await axiosInstance.post("/products/update_create_products", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return res.data.data;
  },

  deleteProduct: async (id: string) => {
    const res = await axiosInstance.post(`/products/delete_product/${id}`);
    return res.data.success;
  },

  removeMedia: async (productId: string, type: "thumbnail" | "image" | "video", imageId?: string) => {
    const body: any = { type };
    if (imageId) body.image_id = imageId;
    const res = await axiosInstance.post(`/products/remove_product_media/${productId}`, body);
    return res.data;
},

toggleProductStatus: async (id: string) => {
  const res = await axiosInstance.post("/toggle-product-status", { id });
  return res.data;
},


};

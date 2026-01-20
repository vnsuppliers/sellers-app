import axiosInstance from "@/services/axiosInstance";

export const OrdersService = {
  getAllOrders: async (page = 1, search = '') => {
    const res = await axiosInstance.get(
      `me/orders?page=${page}&search=${search}`
    );
    return res.data;
  },

  changeOrderStatus: async (
    orderId: string,
    status: string
  ) => {
    const res = await axiosInstance.post('me/change_order_status', {
      order_id: orderId,
      order_status: status,
    });

    return res.data;
  },


  
};

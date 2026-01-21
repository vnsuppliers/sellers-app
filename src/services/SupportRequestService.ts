import axiosInstance from "./axiosInstance";

export const SupportRequestService = async () => {
    try {
        const response = await axiosInstance.get("me/suport-requests/list");
        return response.data;
    } catch (error) {
        throw error;
    }
};



export const ExportSupportRequestService = async (status?: string) => {
  try {
    const url =
      "/me/support-request/export" + (status ? `?status=${status}` : "");

    const res = await axiosInstance.get(url, {
      responseType: "blob",
    });

    const blob = new Blob([res.data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const fileName = status
      ? `support_requests_${status}.xlsx`
      : "support_requests.xlsx";

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", fileName);

    document.body.appendChild(link);
    link.click();

    // cleanup
    link.remove();
    URL.revokeObjectURL(link.href);
  } catch (error) {
    console.error("Support export failed", error);
    throw error;
  }
};



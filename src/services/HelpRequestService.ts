import axiosInstance from "./axiosInstance";

export const HelpRequestService = async () => {
    try {
        const response = await axiosInstance.get("me/help-requests/list");
        return response.data;
    } catch (error) {
        throw error;
    }
};


export const ExportHelpRequestService = async (status?: string) => {
  try {
    const url = "/me/help-request/export" + (status ? `?status=${status}` : "");
    const res = await axiosInstance.get(url, {
      responseType: "blob",
    });

    // Create blob and trigger download
    const blob = new Blob([res.data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const link = document.createElement("a");
    const fileName = status ? `help_requests_${status}.xlsx` : "help_requests.xlsx";
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(link.href);
  } catch (error) {
    console.error("Export error", error);
    throw error;
  }
};

import { useEffect, useState } from "react";
import { VendorLayout } from "@/components/layout/VendorLayout";
import { SupportRequestService } from "@/services/SupportRequestService";

/* ================= ENV ================= */
const ATTACHMENT_BASE_URL =
  import.meta.env.VITE_ASSET_SUPPORT_CENTER_ATTACHEMENT_URL;

/* ================= HELPERS ================= */
const isImage = (url: string) => /\.(jpg|jpeg|png|webp)$/i.test(url);
const isPdf = (url: string) => /\.pdf$/i.test(url);

const statusColor = (status: string) => {
  switch (status?.toLowerCase()) {
    case "open":
      return "bg-green-100 text-green-700";
    case "closed":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

export default function Support() {
  const [supportRequests, setSupportRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  /* TABLE */
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  /* MODAL */
  const [openModal, setOpenModal] = useState(false);
  const [attachmentUrl, setAttachmentUrl] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await SupportRequestService();
        setSupportRequests(res?.data ?? []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  /* ================= FILTER + PAGINATION ================= */
  const filteredData = supportRequests.filter(
    (item) =>
      item.issue?.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase()) ||
      item.status?.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filteredData.length / perPage));
  const startIndex = (currentPage - 1) * perPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + perPage);

  /* ================= ATTACHMENT ================= */
  const openAttachment = (file: string) => {
    setAttachmentUrl(`${ATTACHMENT_BASE_URL}/${file}`);
    setOpenModal(true);
  };

  return (
    <VendorLayout title="Support Requests">
      <div className="rounded-xl border bg-card p-6 shadow-card">

        {/* HEADER */}
        <div className="flex justify-between mb-4">
          <h3 className="text-lg font-semibold">My Support Requests</h3>

          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="border rounded-md px-3 py-2 text-sm"
          />
        </div>

        {/* ================= TABLE ================= */}
       <div className="overflow-x-auto">
            <div className="min-w-[1200px]">
                <table className="w-full text-sm">
                    <thead className="bg-muted border-b">
                    <tr>
                        <th className="px-4 py-3">#</th>
                        <th className="px-4 py-3">Issue</th>
                        <th className="px-4 py-3">Description</th>
                        <th className="px-4 py-3">Resolver</th>
                        <th className="px-4 py-3">Resolution Note</th>
                        <th className="px-4 py-3">Attachment</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Created</th>
                    </tr>
                    </thead>

                    <tbody>
                    {!loading &&
                        paginatedData.map((item, index) => (
                        <tr key={item.id} className="border-b">
                            <td className="px-4 py-3">
                                {(currentPage - 1) * perPage + index + 1}
                            </td>

                            <td className="px-4 py-3 font-medium">{item.issue}</td>

                            <td className="px-4 py-3 text-muted-foreground max-w-[400px] whitespace-normal">
                                {item.description || "-"}
                            </td>

                            <td className="px-4 py-3">
                                {item.resolver_full_name || "—"}
                            </td>

                            <td className="px-4 py-3 text-muted-foreground max-w-[400px] whitespace-normal">
                                {item.resolution_note || "Pending"}
                            </td>

                            <td className="px-4 py-3">
                                {item.attachment ? (
                                    <button
                                    onClick={() => openAttachment(item.attachment)}
                                    className="text-blue-600 underline"
                                    >
                                    View
                                    </button>
                                ) : (
                                    "—"
                                )}
                            </td>

                            <td className="px-4 py-3">
                                <span
                                    className={`px-2 py-1 rounded text-xs ${statusColor(
                                    item.status
                                    )}`}
                                >
                                    {item.status}
                                </span>
                            </td>

                            <td className="px-4 py-3 text-muted-foreground">
                                {new Date(item.created_at).toLocaleDateString()}
                            </td>
                        </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
      </div>

    {/* ================= MODAL ================= */}
    {openModal && attachmentUrl && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
        <div className="bg-white rounded-xl w-[95%] md:w-[75%] h-[90%] flex flex-col overflow-hidden">

        {/* HEADER */}
        <div className="flex items-center justify-between px-4 py-3 border-b">
            <h4 className="font-semibold text-sm">Attachment Preview</h4>
            <button
            onClick={() => setOpenModal(false)}
            className="text-sm border px-3 py-1 rounded hover:bg-gray-100"
            >
            Close
            </button>
        </div>

        {/* BODY */}
        <div className="flex-1 bg-gray-50 overflow-auto flex items-center justify-center p-4">
            {isImage(attachmentUrl) && (
            <img
                src={attachmentUrl}
                alt="Attachment"
                className="max-w-full max-h-full object-contain rounded"
            />
            )}

            {isPdf(attachmentUrl) && (
            <iframe
                src={attachmentUrl}
                className="w-full h-full rounded border"
            />
            )}
        </div>

        </div>
    </div>
    )}


    </VendorLayout>
  );
}

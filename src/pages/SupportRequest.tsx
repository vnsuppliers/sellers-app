import { useEffect, useState } from "react";
import { VendorLayout } from "@/components/layout/VendorLayout";
import {
  SupportRequestService,
  ExportSupportRequestService,
} from "@/services/SupportRequestService";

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
  const [exporting, setExporting] = useState(false);

  /* TABLE */
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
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
  const filteredData = supportRequests.filter((item) => {
    const matchesSearch =
      item.issue?.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase()) ||
      item.status?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "" ||
      item.status?.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filteredData.length / perPage));
  const startIndex = (currentPage - 1) * perPage;
  const paginatedData = filteredData.slice(
    startIndex,
    startIndex + perPage
  );

  /* ================= EXPORT ================= */
  const handleExport = async () => {
    setExporting(true);
    try {
      await ExportSupportRequestService(statusFilter || undefined);
    } catch (e) {
      console.error("Export failed", e);
    } finally {
      setExporting(false);
    }
  };

  /* ================= ATTACHMENT ================= */
  const openAttachment = (file: string) => {
    setAttachmentUrl(`${ATTACHMENT_BASE_URL}/${file}`);
    setOpenModal(true);
  };

  return (
    <VendorLayout title="Support Requests">
      <div className="rounded-xl border border-border bg-card p-6 shadow-card">

        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-4 gap-4">
          <h3 className="text-lg font-semibold">My Support Requests</h3>

          <div className="flex gap-2 flex-wrap">
            {/* Status filter */}
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="border rounded-md px-2 py-2 text-sm"
            >
              <option value="">All</option>
              <option value="open">Open</option>
              <option value="closed">Closed</option>
            </select>

            {/* EXPORT */}
            <button
              onClick={handleExport}
              disabled={exporting}
              className="border rounded-md px-4 py-2 text-sm hover:bg-muted disabled:opacity-50"
            >
              {exporting ? "Exporting..." : "Export"}
            </button>

            {/* Search */}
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

            {/* Rows per page */}
            <select
              value={perPage}
              onChange={(e) => {
                setPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="border rounded-md px-2 py-2 text-sm"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
            </select>
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto border rounded-lg">
          <table className="w-full text-sm border-collapse border border-border">
            <thead className="bg-muted border-b">
              <tr>
                <th className="px-4 py-3 border">#</th>
                <th className="px-4 py-3 border">Issue</th>
                <th className="px-4 py-3 border">Description</th>
                <th className="px-4 py-3 border">Resolver</th>
                <th className="px-4 py-3 border">Resolution Note</th>
                <th className="px-4 py-3 border">Attachment</th>
                <th className="px-4 py-3 border">Status</th>
                <th className="px-4 py-3 border">Created</th>
              </tr>
            </thead>

            <tbody>
              {!loading &&
                paginatedData.map((item, index) => (
                  <tr key={item.id} className="border-b">
                    <td className="px-4 py-3 border font-medium">
                      {(currentPage - 1) * perPage + index + 1}
                    </td>

                    <td className="px-4 py-3 border font-medium">
                      {item.issue}
                    </td>

                    <td className="px-4 py-3 border break-words max-w-[400px]">
                      {item.description || "-"}
                    </td>

                    <td className="px-4 py-3 border">
                      {item.resolver_full_name ||
                        (item.status === "open"
                          ? "Pending — not yet resolved"
                          : "—")}
                    </td>

                    <td className="px-4 py-3 border break-words max-w-[400px]">
                      {item.resolution_note ||
                        (item.status === "open"
                          ? "Pending — not yet resolved"
                          : "-")}
                    </td>

                    <td className="px-4 py-3 border">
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

                    <td className="px-4 py-3 border">
                      <span
                        className={`px-2 py-1 text-xs rounded ${statusColor(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="px-4 py-3 border text-muted-foreground">
                      {new Date(item.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex items-center justify-between mt-4 text-sm">
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="border px-3 py-1 rounded disabled:opacity-50"
            >
              Prev
            </button>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="border px-3 py-1 rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* ================= MODAL ================= */}
      {openModal && attachmentUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
          <div className="bg-white rounded-xl w-[95%] md:w-[75%] h-[90%] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <h4 className="font-semibold text-sm">Attachment Preview</h4>
              <button
                onClick={() => setOpenModal(false)}
                className="text-sm border px-3 py-1 rounded hover:bg-gray-100"
              >
                Close
              </button>
            </div>

            <div className="flex-1 bg-gray-50 overflow-auto flex items-center justify-center p-4">
              {isImage(attachmentUrl) && (
                <img
                  src={attachmentUrl}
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

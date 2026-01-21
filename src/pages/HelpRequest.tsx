import { useEffect, useState } from "react";
import { VendorLayout } from "@/components/layout/VendorLayout";
import {
  HelpRequestService,
  ExportHelpRequestService,
} from "@/services/HelpRequestService";
import { Button } from "@/components/ui/button";

export default function Help() {
  const [helpRequests, setHelpRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [statusFilter, setStatusFilter] = useState(""); // All / Open / Closed
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Fetch help requests
  useEffect(() => {
    const fetchHelpRequests = async () => {
      try {
        const res = await HelpRequestService();
        setHelpRequests(res?.data ?? []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHelpRequests();
  }, []);

  // Status badge colors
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

  // Filter + search combined
  const filteredData = helpRequests.filter((item) => {
    const matchesSearch =
      item.issue?.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase()) ||
      item.status?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "" || item.status?.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredData.length / perPage));
  const startIndex = (currentPage - 1) * perPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + perPage);

  // Export handler
  const handleExport = async () => {
    setExporting(true);
    try {
      await ExportHelpRequestService(statusFilter || undefined);
    } catch (err) {
      console.error("Export error", err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <VendorLayout title="Help Requests">
      <div className="rounded-xl border border-border bg-card p-6 shadow-card">

        {/* HEADER: Filter + Search + Export */}
        <div className="mb-4 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
          <h3 className="text-lg font-semibold">My Help Requests</h3>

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

            {/* Export button */}
            <Button
              variant="outline"
              onClick={handleExport}
              disabled={exporting}
            >
              {exporting ? "Exporting..." : "Export"}
            </Button>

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

        {/* MOBILE VIEW */}
        <div className="space-y-4 md:hidden">
          {loading &&
            Array.from({ length: perPage }).map((_, i) => (
              <div key={i} className="rounded-lg border p-4 animate-pulse space-y-2">
                <div className="h-4 w-40 bg-muted rounded" />
                <div className="h-4 w-full bg-muted rounded" />
                <div className="h-4 w-32 bg-muted rounded" />
              </div>
            ))}

          {!loading &&
            paginatedData.map((item) => (
              <div key={item.id} className="rounded-lg border p-4 space-y-2">
                <div className="font-medium">{item.issue}</div>
                <p className="text-sm text-muted-foreground break-words">
                  <strong>Description: </strong>
                  {item.description || "-"}
                </p>
                <p className="text-sm text-muted-foreground break-words">
                  <strong>Resolution Note: </strong>
                  {item.resolution_note || (item.status === "open" ? "Pending — not yet resolved" : "-")}
                </p>
                <div className="text-sm text-muted-foreground">
                  <strong>Status: </strong>
                  <span className={`mx-2 py-1 text-xs rounded ${statusColor(item.status)}`}>
                    {item.status}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">
                    <strong>Reported on: </strong>
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
        </div>

        {/* DESKTOP TABLE */}
        <div className="hidden md:block overflow-x-auto border rounded-lg">
          <table className="min-w-full text-sm border-collapse border border-border">
            <thead className="border-b bg-muted">
              <tr>
                <th className="px-4 py-3 border">S.no</th>
                <th className="px-4 py-3 border">Issue</th>
                <th className="px-4 py-3 border">Description</th>
                <th className="px-4 py-3 border">Resolution Note</th>
                <th className="px-4 py-3 border">Status</th>
                <th className="px-4 py-3 border">Created</th>
              </tr>
            </thead>
            <tbody>
              {loading &&
                Array.from({ length: perPage }).map((_, i) => (
                  <tr key={i} className="animate-pulse border-b">
                    <td className="px-4 py-3 border"><div className="h-4 w-32 bg-muted rounded" /></td>
                    <td className="px-4 py-3 border"><div className="h-4 w-32 bg-muted rounded" /></td>
                    <td className="px-4 py-3 border"><div className="h-4 w-full bg-muted rounded" /></td>
                    <td className="px-4 py-3 border"><div className="h-4 w-40 bg-muted rounded" /></td>
                    <td className="px-4 py-3 border"><div className="h-4 w-20 bg-muted rounded" /></td>
                    <td className="px-4 py-3 border"><div className="h-4 w-24 bg-muted rounded" /></td>
                  </tr>
                ))}

              {!loading &&
                paginatedData.map((item, index) => (
                  <tr key={item.id} className="border-b">
                    <td className="px-4 py-3 border font-medium">{(currentPage - 1) * perPage + index + 1}</td>
                    <td className="px-4 py-3 border font-medium">{item.issue}</td>
                    <td className="px-4 py-3 border break-words max-w-[260px]">{item.description || "-"}</td>
                    <td className="px-4 py-3 border break-words max-w-[260px]">
                      {item.resolution_note || (item.status === "open" ? "Pending — not yet resolved" : "-")}
                    </td>
                    <td className="px-4 py-3 border">
                      <span className={`px-2 py-1 text-xs rounded ${statusColor(item.status)}`}>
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
    </VendorLayout>
  );
}

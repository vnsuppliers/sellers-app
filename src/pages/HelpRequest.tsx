import { useEffect, useState } from "react";
import { VendorLayout } from "@/components/layout/VendorLayout";
import { HelpRequestService } from "@/services/HelpRequestService";

export default function Help() {
  const [helpRequests, setHelpRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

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

  /* ---------------- FILTER + PAGINATION ---------------- */

  const filteredData = helpRequests.filter(
    (item) =>
      item.issue?.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase()) ||
      item.status?.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filteredData.length / perPage));
  const startIndex = (currentPage - 1) * perPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + perPage);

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

  return (
    <VendorLayout title="Help Requests">
      <div className="rounded-xl border border-border bg-card p-6 shadow-card">

        {/* HEADER */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-4">
          <h3 className="text-lg font-semibold">My Help Requests</h3>

          <div className="flex gap-3">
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

        {/* ===================== MOBILE VIEW ===================== */}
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

                <p className="text-sm text-muted-foreground">
                  <strong>Description: </strong>
                  {item.description || "-"}
                </p>

                <p className="text-sm text-muted-foreground">
                  <strong>Resolution Note: </strong>
                  {item.resolution_note || "Pending"}
                </p>

                <div className="text-sm text-muted-foreground">
                  <strong>Status: </strong>
                  <span
                    className={` mx-2 py-1 text-xs rounded ${statusColor(
                      item.status
                    )}`}
                  >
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

        {/* ===================== DESKTOP TABLE ===================== */}
        <div className="hidden md:block overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="border-b bg-muted">
              <tr>
                 <th className="px-4 py-3 text-left">S.no</th>
                <th className="px-4 py-3 text-left">Issue</th>
                <th className="px-4 py-3 text-left">Description</th>
                <th className="px-4 py-3 text-left">Resolution Note</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Created</th>
              </tr>
            </thead>

            <tbody>
              {loading &&
                Array.from({ length: perPage }).map((_, i) => (
                  <tr key={i} className="animate-pulse border-b">
                    <td className="px-4 py-3"><div className="h-4 w-32 bg-muted rounded" /></td>
                    <td className="px-4 py-3"><div className="h-4 w-32 bg-muted rounded" /></td>
                    <td className="px-4 py-3"><div className="h-4 w-full bg-muted rounded" /></td>
                    <td className="px-4 py-3"><div className="h-4 w-40 bg-muted rounded" /></td>
                    <td className="px-4 py-3"><div className="h-4 w-20 bg-muted rounded" /></td>
                    <td className="px-4 py-3"><div className="h-4 w-24 bg-muted rounded" /></td>
                  </tr>
                ))}

              {!loading &&
                paginatedData.map((item, index) => (
                  <tr key={item.id} className="border-b">
                <td className="px-4 py-3 font-medium">
                      {(currentPage - 1) * perPage + index + 1}
                    </td>
                    <td className="px-4 py-3 font-medium">{item.issue}</td>

                    <td className="px-4 py-3 max-w-[260px] break-words text-muted-foreground">
                      {item.description || "-"}
                    </td>

                    <td className="px-4 py-3 max-w-[260px] break-words text-muted-foreground">
                      {item.resolution_note || "Pending"}
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 text-xs rounded ${statusColor(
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

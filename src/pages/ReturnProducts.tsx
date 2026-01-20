import { useEffect, useState } from "react";
import { VendorLayout } from "@/components/layout/VendorLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, PackageCheck, PackageX } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

/* ================= TYPES ================= */
interface ReturnProduct {
  id: number;
  order_id: string;
  product_name: string;
  sku: string;
  reason: string;
  return_status: "pending" | "approved" | "rejected" | "received";
  quantity: number;
  created_at: string;
}

/* ================= MOCK SERVICE (replace with API) ================= */
const fetchReturnedProducts = async (): Promise<ReturnProduct[]> => {
  return [
    {
      id: 1,
      order_id: "ORD-10231",
      product_name: "Wireless Headphones",
      sku: "WH-HEAD-001",
      reason: "Damaged item",
      return_status: "pending",
      quantity: 1,
      created_at: "2026-01-02",
    },
    {
      id: 2,
      order_id: "ORD-10210",
      product_name: "Smart Watch",
      sku: "SW-009",
      reason: "Wrong item",
      return_status: "received",
      quantity: 1,
      created_at: "2026-01-01",
    },
  ];
};

/* ================= HELPERS ================= */
const statusBadge = (status: string) => {
  switch (status) {
    case "pending":
      return "bg-yellow-100 text-yellow-800";
    case "approved":
      return "bg-blue-100 text-blue-800";
    case "received":
      return "bg-green-100 text-green-800";
    case "rejected":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

/* ================= COMPONENT ================= */
export default function ReturnProducts() {
  const { toast } = useToast();
  const [returns, setReturns] = useState<ReturnProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await fetchReturnedProducts();
        setReturns(data);
      } catch {
        toast({
          title: "Failed to load returns",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const filteredReturns = returns.filter(
    (r) =>
      r.product_name.toLowerCase().includes(search.toLowerCase()) ||
      r.order_id.toLowerCase().includes(search.toLowerCase()) ||
      r.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <VendorLayout title="Returned Products">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by order, product, SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 sm:w-96"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border bg-card shadow-card">
        <table className="min-w-[1000px] w-full text-sm">
          <thead className="bg-muted border-b">
            <tr>
              <th className="px-4 py-3 text-left">Order ID</th>
              <th className="px-4 py-3 text-left">Product</th>
              <th className="px-4 py-3 text-left">SKU</th>
              <th className="px-4 py-3 text-left">Reason</th>
              <th className="px-4 py-3 text-left">Qty</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Returned On</th>
              <th className="px-4 py-3 text-left">Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-6 text-center">
                  Loading returns...
                </td>
              </tr>
            ) : filteredReturns.length > 0 ? (
              filteredReturns.map((item) => (
                <tr key={item.id} className="border-b">
                  <td className="px-4 py-3">{item.order_id}</td>
                  <td className="px-4 py-3 font-medium">
                    {item.product_name}
                  </td>
                  <td className="px-4 py-3">{item.sku}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {item.reason}
                  </td>
                  <td className="px-4 py-3">{item.quantity}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${statusBadge(
                        item.return_status
                      )}`}
                    >
                      {item.return_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(item.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    {item.return_status === "pending" ? (
                      <div className="flex gap-2">
                        <Button size="sm" variant="secondary">
                          <PackageCheck className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                        <Button size="sm" variant="destructive">
                          <PackageX className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        No Action
                      </span>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center">
                  No returned products found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </VendorLayout>
  );
}

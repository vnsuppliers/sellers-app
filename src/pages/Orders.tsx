import { useEffect, useState } from "react";
import { VendorLayout } from "@/components/layout/VendorLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  Filter,
  Eye,
  Package,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { OrdersService } from "@/services/OrdersService";
import { motion, AnimatePresence } from "framer-motion";

/* ================= TYPES ================= */
type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

interface OrderItem {
  name: string;
  qty: number;
  price: number;
}

interface Order {
  id: number;
  orderId: string;
  customer: string;
  email: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  date: string;
  address: string;
}

/* ================= STATUS CONFIG ================= */
const statusConfig: Record<OrderStatus, any> = {
  pending: {
    label: "Pending",
    icon: Clock,
    color: "bg-warning/10 text-warning",
  },
  confirmed: {
    label: "Confirmed",
    icon: CheckCircle,
    color: "bg-blue-100 text-blue-600",
  },
  processing: {
    label: "Processing",
    icon: Package,
    color: "bg-purple-100 text-purple-600",
  },
  shipped: { label: "Shipped", icon: Truck, color: "bg-accent/10 text-accent" },
  delivered: {
    label: "Delivered",
    icon: CheckCircle,
    color: "bg-success/10 text-success",
  },
  cancelled: {
    label: "Cancelled",
    icon: XCircle,
    color: "bg-destructive/10 text-destructive",
  },
};

/* ================= STATUS FLOW ================= */
const statusTransitions: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

/* ================= NORMALIZER ================= */
const normalizeStatus = (s: string): OrderStatus => {
  const v = s?.toLowerCase();
  if (
    [
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ].includes(v)
  )
    return v as OrderStatus;
  return "pending";
};

/* ================= COMPONENT ================= */
export default function Orders() {
  const { toast } = useToast();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [updatingStatus, setUpdatingStatus] = useState<OrderStatus | null>(
    null
  );

  /* ================= FETCH ORDERS ================= */
  const fetchOrders = async (page = 1, search = "") => {
    setLoading(true);
    try {
      const res = await OrdersService.getAllOrders(page, search);
      if (!res?.success || !Array.isArray(res.data?.data)) {
        toast({ title: "Invalid orders response", variant: "destructive" });
        return;
      }

      const mapped: Order[] = res.data.data.map((o: any) => ({
        id: Number(o.id),
        orderId: String(o.order_no),
        customer: o.customer_name ?? "",
        email: o.customer_email ?? "",
        items: Array.isArray(o.items)
          ? o.items.map((i: any) => ({
              name: i.name,
              qty: Number(i.qty),
              price: Number(i.price),
            }))
          : [],
        total: Number(o.total_amount ?? 0),
        status: normalizeStatus(o.order_status),
        date: o.order_date ? new Date(o.order_date).toLocaleDateString() : "",
        address: [
          o.address1,
          o.address2,
          o.village,
          o.mandal,
          o.city,
          o.state,
          o.postal_code,
          o.country,
        ]
          .filter(Boolean)
          .join(", "),
      }));

      setOrders(mapped);
      setCurrentPage(res.data.current_page);
      setLastPage(res.data.last_page);
    } catch {
      toast({ title: "Failed to load orders", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(currentPage, searchTerm);
  }, [currentPage]);

  /* ================= FILTER ================= */
  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || o.status === statusFilter;

    return matchesSearch && matchesStatus;
  });


  /* ================= UPDATE STATUS ================= */
  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    setUpdatingStatus(status);
    try {
      const res = await OrdersService.changeOrderStatus(orderId, status);
      if (res?.success) {
        setOrders((prev) =>
          prev.map((o) => (o.orderId === orderId ? { ...o, status } : o))
        );
        toast({ title: "Order status updated successfully" });
        setSelectedOrder(null);
      } else {
        toast({
          title: "Failed to update order status",
          variant: "destructive",
        });
      }
    } catch {
      toast({ title: "Failed to update order status", variant: "destructive" });
    } finally {
      setUpdatingStatus(null);
    }
  };

  /* ================= SKELETON ================= */
  const SkeletonRow = () => (
    <tr className="border-t">
      {Array.from({ length: 6 }).map((_, i) => (
        <td key={i} className="px-6 py-4">
          <div className="h-4 w-full rounded bg-muted animate-pulse" />
        </td>
      ))}
    </tr>
  );

  /* ================= RENDER ================= */
  return (
    <VendorLayout title="Orders">
      {/* FILTERS */}
      <div className="mb-6 flex justify-between">
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search orders..."
              className="pl-10 w-64"
            />
          </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-44">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Filter status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            {Object.keys(statusConfig).map((s) => (
              <SelectItem key={s} value={s.toLowerCase()}>
                {statusConfig[s as OrderStatus].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        </div>
        <div className="text-sm text-muted-foreground">
          {filteredOrders.length} orders
        </div>
      </div>

      {/* TABLE */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-6 py-4 text-left">Order ID</th>
              <th className="px-6 py-4 text-left">Customer</th>
              <th className="px-6 py-4 text-left">Date</th>
              <th className="px-6 py-4 text-left">Total</th>
              <th className="px-6 py-4 text-left">Status</th>
              <th className="px-6 py-4 text-left">Action</th>
            </tr>
          </thead>
         <tbody>
          {loading ? (
            <>
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
            </>
          ) : filteredOrders.length === 0 ? (
            <tr>
              <td colSpan={6} className="text-center py-6 text-gray-500">
                No orders found matching your search or filter.
              </td>
            </tr>
          ) : (
            <AnimatePresence>
              {filteredOrders.map((o, idx) => {
                const cfg = statusConfig[o.status];
                const Icon = cfg.icon;
                return (
                  <motion.tr
                    key={`${o.id}-${idx}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="border-t"
                  >
                    <td className="px-6 py-4 font-medium">{o.orderId}</td>
                    <td className="px-6 py-4">
                      <p className="font-medium">{o.customer}</p>
                      <p className="text-xs text-muted-foreground">{o.email}</p>
                    </td>
                    <td className="px-6 py-4">{o.date}</td>
                    <td className="px-6 py-4 font-medium">₹{o.total}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs ${cfg.color}`}
                      >
                        <Icon className="h-3 w-3" />
                        {cfg.label}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedOrder(o)}
                      >
                        <Eye className="h-4 w-4 mr-1" /> View
                      </Button>
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          )}
        </tbody>

        </table>
      </div>

      {/* PAGINATION */}
      <div className="flex justify-end gap-2 mt-4">
        <Button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((p) => p - 1)}
        >
          Prev
        </Button>
        <span className="px-3 py-1 border rounded">
          {currentPage} / {lastPage}
        </span>
        <Button
          disabled={currentPage === lastPage}
          onClick={() => setCurrentPage((p) => p + 1)}
        >
          Next
        </Button>
      </div>

      {/* MODAL */}
      <Dialog
        open={!!selectedOrder}
        onOpenChange={() => setSelectedOrder(null)}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Order Details – {selectedOrder?.orderId}</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="bg-muted/50 p-4 rounded">
                <p>{selectedOrder.customer}</p>
                <p className="text-sm">{selectedOrder.email}</p>
                <p className="text-sm mt-2">{selectedOrder.address}</p>
              </div>
              {selectedOrder.items.map((i, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>
                    {i.name} × {i.qty}
                  </span>
                  <span>₹{i.price * i.qty}</span>
                </div>
              ))}
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span>₹{selectedOrder.total}</span>
              </div>

              {statusTransitions[selectedOrder.status].length > 0 && (
                <div className="grid grid-cols-2 gap-2">
                  {statusTransitions[selectedOrder.status].map((s) => {
                    const cfg = statusConfig[s];
                    const Icon = cfg.icon;
                    const isUpdating = updatingStatus === s;

                    return (
                      <Button
                        key={s}
                        variant="outline"
                        size="sm"
                        className="justify-start gap-2 relative"
                        onClick={() =>
                          updateOrderStatus(selectedOrder.orderId, s)
                        }
                        disabled={isUpdating}
                      >
                        {isUpdating && (
                          <span className="absolute inset-0 flex items-center justify-center">
                            <span className="animate-spin h-4 w-4 border-2 border-t-transparent border-current rounded-full" />
                          </span>
                        )}
                        <span
                          className={
                            isUpdating ? "opacity-0" : "flex items-center gap-2"
                          }
                        >
                          <Icon className="h-4 w-4" />
                          {cfg.label}
                        </span>
                      </Button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </VendorLayout>
  );
}

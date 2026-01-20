import { useEffect, useState } from 'react';
import { VendorLayout } from '@/components/layout/VendorLayout';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faIndianRupeeSign, 
  faShoppingCart, 
  faBoxesStacked, 
  faArrowTrendUp 
} from '@fortawesome/free-solid-svg-icons';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import CountUp from 'react-countup';
import DashboardService from '@/services/DashboardService';
import { ArrowRight, AlertCircle } from 'lucide-react';

export default function Dashboard() {
  const [metrics, setMetrics] = useState<any>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<any[]>([]);
  const [salesData, setSalesData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const statusConfig: Record<string, any> = {
    pending: { label: "Pending", color: "bg-warning/10 text-warning" },
    confirmed: { label: "Confirmed", color: "bg-blue-100 text-blue-600" },
    processing: { label: "Processing", color: "bg-purple-100 text-purple-600" },
    shipped: { label: "Shipped", color: "bg-accent/10 text-accent" },
    delivered: { label: "Delivered", color: "bg-success/10 text-success" },
    cancelled: { label: "Cancelled", color: "bg-destructive/10 text-destructive" },
  };

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      const res = await DashboardService.getDashboardMetrics();
      if (res.success) {
        setMetrics(res.metrics);
        setRecentOrders(res.recentOrders);
        setLowStockProducts(res.lowStockProducts);

        const sales = res.recentOrders.map((order: any, idx: number) => ({
          name: `Day ${idx + 1}`,
          sales: parseFloat(order.total_amount),
        }));
        setSalesData(sales);
      }
      setLoading(false);
    };
    fetchDashboard();
  }, []);

  return (
    <VendorLayout title="Dashboard">
      {/* Metrics */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Revenue"
          value={
            loading ? '...' : <CountUp end={metrics.total_revenue} prefix="₹" duration={1.5} separator="," />
          }
          icon={() => <FontAwesomeIcon icon={faIndianRupeeSign} className="h-5 w-5" />}
          iconColor="bg-success/10 text-success"
        />

        <MetricCard
          title="Total Orders"
          value={
            loading ? '...' : <CountUp end={metrics.total_orders} duration={1.5} separator="," />
          }
          icon={() => <FontAwesomeIcon icon={faShoppingCart} className="h-5 w-5" />}
          iconColor="bg-primary/10 text-primary"
        />

        <MetricCard
          title="Products"
          value={
            loading ? '...' : <CountUp end={metrics.products_count} duration={1.5} separator="," />
          }
          change={`${metrics?.low_stock_count || 0} low stock`}
          changeType="neutral"
          icon={() => <FontAwesomeIcon icon={faBoxesStacked} className="h-5 w-5" />}
          iconColor="bg-accent/10 text-accent"
        />

        <MetricCard
          title="Conversion Rate"
          value={
            loading ? '...' : <CountUp end={metrics.conversion_rate} suffix="%" duration={1.5} />
          }
          icon={() => <FontAwesomeIcon icon={faArrowTrendUp} className="h-5 w-5" />}
          iconColor="bg-warning/10 text-warning"
        />
      </div>

      {/* Sales Chart */}
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border border-border bg-card p-6 shadow-card">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">Sales Overview</h3>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip formatter={(value:number) => [`₹${value.toLocaleString()}`, 'Sales']} />
                <Area type="monotone" dataKey="sales" stroke="hsl(var(--primary))" fill="hsl(var(--primary)/0.2)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Low Stock Products */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <div className="mb-4 flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-warning" />
            <h3 className="text-lg font-semibold text-foreground">Low Stock Alert</h3>
          </div>
          <div className="space-y-4">
            {lowStockProducts.map((product) => (
              <div key={product.name} className="flex items-center justify-between rounded-lg bg-warning/5 p-3">
                <span className="text-sm font-medium text-foreground">{product.name}</span>
                <span className="rounded-full bg-warning/10 px-2 py-1 text-xs font-medium text-warning">
                  {product.stock} left
                </span>
              </div>
            ))}
          </div>
          <Button variant="outline" className="mt-4 w-full" asChild>
            <Link to="/products">
              Manage Inventory
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="mt-8 rounded-xl border border-border bg-card p-6 shadow-card">
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">Recent Orders</h3>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/orders">
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Order ID</th>
                <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Customer</th>
                <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Amount</th>
                <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => {
                const statusKey = order.order_status?.toLowerCase() || 'pending';
                const status = statusConfig[statusKey] || statusConfig.pending;

                return (
                  <tr key={order.order_id} className="border-b border-border last:border-0">
                    <td className="py-4 text-sm font-medium text-foreground">{order.order_id}</td>
                    <td className="py-4 text-sm text-muted-foreground">{order.customer_name}</td>
                    <td className="py-4 text-sm font-medium text-foreground">₹{order.total_amount.toLocaleString()}</td>
                    <td className="py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${status.color}`}>
                        {status.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </VendorLayout>
  );
}

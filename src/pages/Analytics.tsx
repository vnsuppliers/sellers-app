import { useEffect, useState } from 'react';
import { VendorLayout } from '@/components/layout/VendorLayout';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faIndianRupeeSign, 
  faUsers, 
  faShoppingBag, 
  faChartLine 
} from '@fortawesome/free-solid-svg-icons';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar,
  PieChart, Pie, Cell
} from 'recharts';
import AnalyticsService from '@/services/AnalyticsService';
import CountUp from 'react-countup';

export default function Analytics() {
  const [metrics, setMetrics] = useState<any>(null);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [dailySalesData, setDailySalesData] = useState<any[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await AnalyticsService.getAnalytics();
        if (res.success) {
          setMetrics(res.metrics);
          setRevenueData(res.revenueData);
          setDailySalesData(res.dailySalesData);
          setCategoryData(
            res.categoryData.map((c: any, idx: number) => ({
              name: c.name,
              value: c.value,
              color: `hsl(${(idx * 60) % 360}, 70%, 50%)`
            }))
          );
          setTopProducts(res.topProducts);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  return (
    <VendorLayout title="Analytics & Reports">
      {/* Metrics */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Revenue"
          value={
            loading ? '...' : (
              <CountUp 
                end={metrics.total_revenue} 
                prefix="₹" 
                duration={1.5} 
                separator=","
              />
            )
          }
          icon={() => <FontAwesomeIcon icon={faIndianRupeeSign} className="h-5 w-5" />}
          iconColor="bg-success/10 text-success"
        />

        <MetricCard
          title="Total Orders"
          value={
            loading ? '...' : <CountUp end={metrics.total_orders} duration={1.5} />
          }
          icon={() => <FontAwesomeIcon icon={faShoppingBag} className="h-5 w-5" />}
          iconColor="bg-primary/10 text-primary"
        />

        <MetricCard
          title="New Customers"
          value={
            loading ? '...' : <CountUp end={metrics.total_users} duration={1.5} />
          }
          icon={() => <FontAwesomeIcon icon={faUsers} className="h-5 w-5" />}
          iconColor="bg-accent/10 text-accent"
        />

        <MetricCard
          title="Avg Order Value"
          value={
            loading ? '...' : (
              <CountUp 
                end={metrics.avg_order_value} 
                prefix="₹" 
                decimals={2} 
                duration={1.5} 
                separator=","
              />
            )
          }
          icon={() => <FontAwesomeIcon icon={faChartLine} className="h-5 w-5" />}
          iconColor="bg-warning/10 text-warning"
        />
      </div>

      {/* Revenue & Daily Sales */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Revenue Chart */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <h3 className="text-lg font-semibold mb-4">Revenue Overview</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(v) => `₹${v/1000}k`} />
                <Tooltip formatter={(value:number) => [`₹${value.toLocaleString()}`, 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" fill="url(#colorRevenue)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Daily Sales Chart */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <h3 className="text-lg font-semibold mb-4">Daily Sales</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailySalesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip />
                <Bar dataKey="sales" fill="hsl(var(--accent))" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Categories & Top Products */}
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Sales by Category */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <h3 className="text-lg font-semibold mb-4">Sales by Category</h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} dataKey="value" cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5}>
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value:number)=>[value,'Sales']} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2">
            {categoryData.map(cat => (
              <div key={cat.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full" style={{backgroundColor: cat.color}}/>
                  <span className="text-sm text-muted-foreground">{cat.name}</span>
                </div>
                <span className="text-sm font-medium text-foreground">{cat.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card p-6 shadow-card">
          <h3 className="text-lg font-semibold mb-4">Top Selling Products</h3>
          <div className="space-y-4">
            {topProducts.map((p,index)=>(
              <div key={p.name} className="flex items-center gap-4">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-sm font-medium text-muted-foreground">{index+1}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.sales} units sold</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-foreground">₹{p.revenue.toLocaleString()}</p>
                  <p className="text-xs text-success">Revenue</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </VendorLayout>
  );
}

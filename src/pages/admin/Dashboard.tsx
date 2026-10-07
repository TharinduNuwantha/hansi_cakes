import React, { useEffect, useState } from 'react';
import { ShoppingBag, Users, IndianRupee, TrendingUp, Package, Loader2, Download, ExternalLink } from 'lucide-react';
import { adminService } from '../../services/adminService';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await adminService.getDashboardStats();
        setStats(data);
      } catch (error) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const handleExportCSV = () => {
    if (!stats?.recentOrders || stats.recentOrders.length === 0) return;
    
    const headers = ['Order ID', 'Customer Name', 'Customer Email', 'Date', 'Status', 'Total (LKR)'];
    const csvContent = [
      headers.join(','),
      ...stats.recentOrders.map((o: any) => 
        `"${o.order_number}","${o.first_name} ${o.last_name}","${o.email || ''}","${new Date(o.created_at).toLocaleDateString()}","${o.order_status}","${o.total_amount}"`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `recent_orders_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-brand-strawberry" />
      </div>
    );
  }

  const statCards = [
    { name: 'Total Revenue', value: `LKR ${stats?.totalRevenue?.toLocaleString() || '0'}`, icon: IndianRupee, trend: '+12.5%' },
    { name: 'Total Orders', value: stats?.totalOrders || '0', icon: ShoppingBag, trend: '+5.2%' },
    { name: 'Total Customers', value: stats?.totalUsers || '0', icon: Users, trend: '+18.1%' },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-brand-brown font-serif tracking-tight mb-2">Dashboard</h1>
          <p className="text-brand-muted font-medium text-lg">Welcome back. Here's what's happening today.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="bg-white p-8 rounded-[2rem] shadow-boutique border border-brand-petal/50 relative overflow-hidden group">
              {/* Decorative background circle */}
              <div className="absolute -right-8 -top-8 w-32 h-32 bg-brand-blush rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700 ease-out"></div>
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <div className="w-14 h-14 bg-brand-softwhite rounded-2xl flex items-center justify-center text-brand-strawberry shadow-inner border border-brand-petal">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-emerald-600 font-bold flex items-center text-sm bg-emerald-50 px-3 py-1 rounded-full">
                    <TrendingUp className="w-3.5 h-3.5 mr-1" />
                    {stat.trend}
                  </span>
                </div>
                <h3 className="text-brand-muted font-medium tracking-wide uppercase text-xs mb-2">{stat.name}</h3>
                <p className="text-4xl font-bold text-brand-brown font-serif tracking-tight">{stat.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-8">
        <div className="bg-white rounded-[2rem] shadow-boutique border border-brand-petal/50 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-8 border-b border-brand-petal/50 bg-white">
            <h2 className="text-2xl font-bold text-brand-brown font-serif">Recent Orders</h2>
            <div className="flex items-center space-x-4 mt-4 sm:mt-0">
              <button 
                onClick={handleExportCSV}
                className="flex items-center px-4 py-2 text-sm font-bold text-brand-charcoal bg-brand-softwhite border border-brand-petal rounded-xl hover:bg-brand-blush hover:text-brand-strawberry transition-all duration-300"
              >
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </button>
              <Link to="/admin/orders" className="flex items-center text-sm font-bold text-brand-strawberry hover:text-brand-berry transition-colors">
                View All <ExternalLink className="w-4 h-4 ml-1.5" />
              </Link>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-brand-softwhite/50 text-brand-muted text-[11px] uppercase tracking-[0.15em] font-bold">
                  <th className="py-5 px-8">Order ID</th>
                  <th className="py-5 px-8">Customer</th>
                  <th className="py-5 px-8">Date</th>
                  <th className="py-5 px-8">Status</th>
                  <th className="py-5 px-8 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-petal/50">
                {stats?.recentOrders?.length > 0 ? (
                  stats.recentOrders.map((order: any) => (
                    <tr key={order.id} className="hover:bg-brand-blush/20 transition-colors duration-200">
                      <td className="py-5 px-8 text-sm font-bold text-brand-brown font-serif tracking-wide">{order.order_number}</td>
                      <td className="py-5 px-8">
                        <div className="text-sm font-bold text-brand-charcoal">{order.first_name ? `${order.first_name} ${order.last_name}` : 'Guest'}</div>
                        <div className="text-xs text-brand-muted mt-0.5">{order.email || '-'}</div>
                      </td>
                      <td className="py-5 px-8 text-sm font-medium text-brand-muted">
                        {new Date(order.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td className="py-5 px-8">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider
                          ${order.order_status === 'completed' ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' : 
                            order.order_status === 'pending' ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200' : 
                            order.order_status === 'cancelled' ? 'bg-red-50 text-red-700 ring-1 ring-red-200' :
                            'bg-brand-blush text-brand-strawberry ring-1 ring-brand-rose'}`}>
                          {order.order_status}
                        </span>
                      </td>
                      <td className="py-5 px-8 text-sm font-bold text-brand-brown text-right font-serif">
                        LKR {order.total_amount.toLocaleString()}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-16 text-center text-sm text-brand-muted">
                      <div className="flex flex-col items-center justify-center">
                        <div className="w-16 h-16 bg-brand-softwhite rounded-full flex items-center justify-center mb-4">
                          <Package className="w-8 h-8 text-brand-rose" />
                        </div>
                        <p className="font-medium text-brand-charcoal text-base">No recent orders</p>
                        <p className="mt-1">They will appear here when customers make purchases.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

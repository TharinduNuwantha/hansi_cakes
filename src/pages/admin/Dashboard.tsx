import React, { useEffect, useState } from 'react';
import { ShoppingBag, Users, IndianRupee, TrendingUp, Package, Loader2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import toast from 'react-hot-toast';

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

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-brand-strawberry" />
      </div>
    );
  }

  const statCards = [
    { name: 'Total Revenue', value: `LKR ${stats?.totalRevenue?.toLocaleString() || '0'}`, icon: IndianRupee },
    { name: 'Total Orders', value: stats?.totalOrders || '0', icon: ShoppingBag },
    { name: 'Total Customers', value: stats?.totalUsers || '0', icon: Users },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 font-serif tracking-wide">Overview</h1>
        <p className="text-slate-500 mt-1">Welcome back. Here's what's happening with your store today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="bg-white p-6 rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-brand-rose/20 hover:border-brand-rose/50 transition-colors">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-brand-blush/30 rounded-xl flex items-center justify-center text-brand-strawberry">
                  <Icon className="w-6 h-6" />
                </div>
              </div>
              <h3 className="text-slate-500 text-sm font-medium">{stat.name}</h3>
              <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-8">
        <div className="bg-white rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-brand-rose/20 p-6 overflow-hidden">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-900 font-serif">Recent Orders</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500 text-sm">
                  <th className="pb-3 font-medium px-4">Order ID</th>
                  <th className="pb-3 font-medium px-4">Customer</th>
                  <th className="pb-3 font-medium px-4">Date</th>
                  <th className="pb-3 font-medium px-4">Status</th>
                  <th className="pb-3 font-medium px-4">Total</th>
                </tr>
              </thead>
              <tbody>
                {stats?.recentOrders?.length > 0 ? (
                  stats.recentOrders.map((order: any) => (
                    <tr key={order.id} className="border-b last:border-0 border-slate-50 hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-4 text-sm font-medium text-slate-900">{order.order_number}</td>
                      <td className="py-4 px-4 text-sm text-slate-600">
                        {order.first_name ? `${order.first_name} ${order.last_name}` : 'Guest'}
                      </td>
                      <td className="py-4 px-4 text-sm text-slate-500">
                        {new Date(order.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-4 text-sm">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize
                          ${order.order_status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 
                            order.order_status === 'pending' ? 'bg-amber-50 text-amber-600' : 
                            order.order_status === 'cancelled' ? 'bg-red-50 text-red-600' :
                            'bg-blue-50 text-blue-600'}`}>
                          {order.order_status}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-sm font-medium text-slate-900">
                        LKR {order.total_amount.toLocaleString()}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-sm text-slate-500">
                      <div className="flex flex-col items-center justify-center">
                        <Package className="w-10 h-10 text-slate-200 mb-2" />
                        No recent orders found.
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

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
    { name: 'Total Revenue', value: `LKR ${stats?.totalRevenue?.toLocaleString() || '0'}`, icon: IndianRupee },
    { name: 'Total Orders', value: stats?.totalOrders || '0', icon: ShoppingBag },
    { name: 'Total Customers', value: stats?.totalUsers || '0', icon: Users },
  ];

  return (
    <div>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-serif tracking-wide">Overview</h1>
          <p className="text-slate-500 mt-1">Welcome back. Here's what's happening with your store today.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-700">
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <h3 className="text-slate-500 text-sm font-medium">{stat.name}</h3>
              <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-8">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="flex items-center justify-between p-6 border-b border-slate-100">
            <h2 className="text-lg font-bold text-slate-900 font-serif">Recent Orders</h2>
            <div className="flex items-center space-x-3">
              <button 
                onClick={handleExportCSV}
                className="flex items-center px-3 py-1.5 text-sm font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-md hover:bg-slate-100 transition-colors"
              >
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </button>
              <Link to="/admin/orders" className="flex items-center text-sm font-medium text-brand-strawberry hover:text-brand-rose transition-colors">
                View all <ExternalLink className="w-4 h-4 ml-1" />
              </Link>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="py-3 px-6 font-medium">Order ID</th>
                  <th className="py-3 px-6 font-medium">Customer</th>
                  <th className="py-3 px-6 font-medium">Date</th>
                  <th className="py-3 px-6 font-medium">Status</th>
                  <th className="py-3 px-6 font-medium text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats?.recentOrders?.length > 0 ? (
                  stats.recentOrders.map((order: any) => (
                    <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-4 px-6 text-sm font-medium text-slate-900">{order.order_number}</td>
                      <td className="py-4 px-6 text-sm text-slate-600">
                        {order.first_name ? `${order.first_name} ${order.last_name}` : 'Guest'}
                      </td>
                      <td className="py-4 px-6 text-sm text-slate-500">
                        {new Date(order.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-6 text-sm">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                          ${order.order_status === 'completed' ? 'bg-emerald-100 text-emerald-800' : 
                            order.order_status === 'pending' ? 'bg-amber-100 text-amber-800' : 
                            order.order_status === 'cancelled' ? 'bg-red-100 text-red-800' :
                            'bg-blue-100 text-blue-800'}`}>
                          {order.order_status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-sm font-medium text-slate-900 text-right">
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

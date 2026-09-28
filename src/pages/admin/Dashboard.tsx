import React from 'react';
import { ShoppingBag, Users, IndianRupee, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  const stats = [
    { name: 'Total Revenue', value: 'LKR 45,000', icon: IndianRupee, trend: '+12.5%' },
    { name: 'Total Orders', value: '156', icon: ShoppingBag, trend: '+8.2%' },
    { name: 'Active Users', value: '2,405', icon: Users, trend: '+14.1%' },
    { name: 'Conversion Rate', value: '4.3%', icon: TrendingUp, trend: '+2.4%' },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Overview</h1>
        <p className="text-slate-500 mt-1">Here's what's happening with your store today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-brand-blush/30 rounded-xl flex items-center justify-center text-brand-strawberry">
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-sm font-medium text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                  {stat.trend}
                </span>
              </div>
              <h3 className="text-slate-500 text-sm font-medium">{stat.name}</h3>
              <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Recent Orders</h2>
          <div className="space-y-4">
            <div className="text-sm text-slate-500 italic">No recent orders found.</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Popular Products</h2>
          <div className="space-y-4">
             <div className="text-sm text-slate-500 italic">Analytics data will appear here.</div>
          </div>
        </div>
      </div>
    </div>
  );
}

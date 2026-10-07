import React, { useState } from 'react';
import { Outlet, Link, useLocation, Navigate } from 'react-router-dom';
import { LayoutDashboard, ShoppingBag, CakeSlice, Users, Settings, LogOut, Menu, X, Bell, Search, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrderContext';

export default function AdminLayout() {
  const { user, isAuthenticated, logout } = useAuth();
  const { orders } = useOrders();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  if (!isAuthenticated || user?.role !== 'admin') {
    return <Navigate to="/login" replace />;
  }

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Orders', path: '/admin/orders', icon: ShoppingBag },
    { name: 'Products', path: '/admin/products', icon: CakeSlice },
    { name: 'Users', path: '/admin/users', icon: Users },
    { name: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  const recentOrders = orders.slice(0, 5);
  const pendingOrders = orders.filter(o => o.orderStatus === 'ORDER RECEIVED' || o.orderStatus === 'pending');

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo and Desktop Nav */}
            <div className="flex items-center">
              <Link to="/admin" className="flex items-center mr-8">
                <span className="text-xl font-serif font-bold tracking-tight text-slate-900">
                  Hansi Cakes <span className="text-brand-strawberry">Admin</span>
                </span>
              </Link>
              
              <nav className="hidden md:flex space-x-1">
                {navItems.map((item) => {
                  const isActive = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
                  return (
                    <Link
                      key={item.name}
                      to={item.path}
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive 
                          ? 'bg-slate-100 text-slate-900' 
                          : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      {item.name}
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Right side utilities */}
            <div className="flex items-center space-x-4">
              {/* Quick Actions */}
              <div className="hidden sm:flex items-center space-x-2 mr-2">
                <Link to="/admin/products/build" className="text-xs font-medium bg-slate-900 text-white px-3 py-1.5 rounded-md hover:bg-slate-800 transition-colors flex items-center">
                  <Plus className="w-3.5 h-3.5 mr-1" /> Product
                </Link>
              </div>

              {/* Notifications */}
              <div className="relative">
                <button 
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors relative"
                >
                  <Bell className="w-5 h-5" />
                  {pendingOrders.length > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-strawberry rounded-full ring-2 ring-white"></span>
                  )}
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-slate-200 py-2 z-50">
                    <div className="px-4 py-2 border-b border-slate-100 flex justify-between items-center">
                      <h3 className="text-sm font-bold">Notifications</h3>
                      <span className="text-xs bg-slate-100 px-2 py-0.5 rounded-full">{pendingOrders.length} New</span>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {pendingOrders.length > 0 ? (
                        pendingOrders.map(order => (
                          <Link key={order.orderId} to={`/admin/orders`} className="block px-4 py-3 hover:bg-slate-50 border-b border-slate-50 last:border-0">
                            <p className="text-sm font-medium text-slate-900">New Order: {order.orderId}</p>
                            <p className="text-xs text-slate-500 mt-0.5">LKR {order.total?.toLocaleString()}</p>
                          </Link>
                        ))
                      ) : (
                        <div className="px-4 py-6 text-center text-sm text-slate-500">
                          No new notifications
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Profile / Logout */}
              <div className="flex items-center pl-4 border-l border-slate-200">
                <div className="hidden md:block text-right mr-3">
                  <div className="text-sm font-medium text-slate-900">{user?.first_name}</div>
                  <div className="text-xs text-slate-500 capitalize">{user?.role}</div>
                </div>
                <button 
                  onClick={() => { logout(); window.location.href = '/'; }}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>

              {/* Mobile menu button */}
              <button 
                className="md:hidden p-2 text-slate-400 hover:bg-slate-100 rounded-md"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-50 flex items-center"
                >
                  <item.icon className="w-5 h-5 mr-3 text-slate-400" />
                  {item.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
}

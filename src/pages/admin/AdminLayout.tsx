import React, { useState } from 'react';
import { Outlet, Link, useLocation, Navigate } from 'react-router-dom';
import { LayoutDashboard, ShoppingBag, CakeSlice, Users, Settings, LogOut, Menu, X, Bell, Plus, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrderContext';

export default function AdminLayout() {
  const { user, isAuthenticated, logout } = useAuth();
  const { orders } = useOrders();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  if (!isAuthenticated || user?.role !== 'admin') {
    return <Navigate to="/login" replace />;
  }

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Orders', path: '/admin/orders', icon: ShoppingBag },
    { name: 'Products', path: '/admin/products', icon: CakeSlice },
    { name: 'Customers', path: '/admin/users', icon: Users },
    { name: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  const pendingOrders = orders.filter(o => o.orderStatus === 'ORDER RECEIVED' || o.orderStatus === 'pending');

  return (
    <div className="min-h-screen bg-brand-softwhite font-body selection:bg-brand-rose selection:text-brand-brown">
      {/* Premium Dark Navbar */}
      <header className="bg-brand-brown text-white sticky top-0 z-50 shadow-lg">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="flex justify-between items-center h-20">
            {/* Logo and Desktop Nav */}
            <div className="flex items-center gap-12">
              <Link to="/admin" className="flex items-center group">
                <div className="w-10 h-10 bg-brand-strawberry rounded-full flex items-center justify-center mr-3 shadow-lg shadow-brand-strawberry/20 group-hover:scale-105 transition-transform duration-300">
                  <CakeSlice className="w-5 h-5 text-white" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xl font-serif font-bold tracking-wide text-white leading-tight">
                    Hansi Cakes
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-brand-rose/80 font-medium">
                    Boutique Admin
                  </span>
                </div>
              </Link>
              
              <nav className="hidden lg:flex space-x-1">
                {navItems.map((item) => {
                  const isActive = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
                  return (
                    <Link
                      key={item.name}
                      to={item.path}
                      className={`px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                        isActive 
                          ? 'bg-white/10 text-brand-blush shadow-inner backdrop-blur-sm' 
                          : 'text-brand-cream/70 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <item.icon className={`w-4 h-4 ${isActive ? 'text-brand-rose' : 'opacity-70'}`} />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Right side utilities */}
            <div className="flex items-center space-x-5">
              {/* Quick Action Button */}
              <div className="hidden sm:block">
                <Link 
                  to="/admin/products/build" 
                  className="text-sm font-medium bg-brand-strawberry text-white px-5 py-2.5 rounded-full hover:bg-brand-berry hover:shadow-lg hover:shadow-brand-strawberry/20 transition-all duration-300 flex items-center gap-2 border border-brand-strawberry/50"
                >
                  <Plus className="w-4 h-4" /> New Product
                </Link>
              </div>

              {/* Notifications */}
              <div className="relative">
                <button 
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  className="p-2.5 text-brand-cream/80 hover:text-white hover:bg-white/10 rounded-full transition-all duration-300 relative"
                >
                  <Bell className="w-5 h-5" />
                  {pendingOrders.length > 0 && (
                    <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-brand-strawberry rounded-full ring-4 ring-brand-brown animate-pulse"></span>
                  )}
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-boutique border border-brand-petal py-2 z-50 overflow-hidden transform origin-top-right transition-all">
                    <div className="px-5 py-3 border-b border-brand-petal flex justify-between items-center bg-brand-blush/30">
                      <h3 className="text-sm font-bold text-brand-brown font-serif">Notifications</h3>
                      <span className="text-[10px] uppercase tracking-wider font-bold bg-brand-strawberry text-white px-2 py-0.5 rounded-full">{pendingOrders.length} New</span>
                    </div>
                    <div className="max-h-[300px] overflow-y-auto">
                      {pendingOrders.length > 0 ? (
                        pendingOrders.map(order => (
                          <Link key={order.orderId} to={`/admin/orders`} className="block px-5 py-4 hover:bg-brand-blush/50 border-b border-brand-petal last:border-0 transition-colors">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-brand-strawberry/10 text-brand-strawberry flex items-center justify-center flex-shrink-0">
                                <ShoppingBag className="w-4 h-4" />
                              </div>
                              <div>
                                <p className="text-sm font-medium text-brand-brown">New Order: #{order.orderId.slice(0,6)}</p>
                                <p className="text-xs text-brand-muted mt-0.5 font-medium">LKR {order.total?.toLocaleString()}</p>
                              </div>
                            </div>
                          </Link>
                        ))
                      ) : (
                        <div className="px-5 py-8 text-center flex flex-col items-center justify-center text-brand-muted">
                          <Bell className="w-8 h-8 opacity-20 mb-2" />
                          <p className="text-sm font-medium">You're all caught up</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Dropdown */}
              <div className="relative pl-2 border-l border-white/10">
                <button 
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-3 p-1.5 pr-3 hover:bg-white/5 rounded-full transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-brand-gold/20 flex items-center justify-center text-brand-gold font-serif font-bold text-lg">
                    {user?.first_name?.charAt(0) || 'A'}
                  </div>
                  <div className="hidden md:block text-left">
                    <div className="text-sm font-medium text-white leading-tight">{user?.first_name}</div>
                    <div className="text-[10px] text-brand-cream/60 uppercase tracking-wider font-semibold">{user?.role}</div>
                  </div>
                  <ChevronDown className="w-4 h-4 text-brand-cream/50 hidden md:block" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-3 w-48 bg-white rounded-2xl shadow-boutique border border-brand-petal py-2 z-50">
                    <button 
                      onClick={() => { logout(); window.location.href = '/'; }}
                      className="w-full flex items-center px-5 py-3 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4 mr-3" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>

              {/* Mobile menu button */}
              <button 
                className="lg:hidden p-2 text-brand-cream/80 hover:bg-white/10 rounded-full transition-colors"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-white/10 bg-brand-brown/95 backdrop-blur-md pb-4 pt-2 px-4 shadow-xl">
            <div className="space-y-1">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block px-4 py-3 rounded-xl text-base font-medium flex items-center gap-3 transition-colors ${
                      isActive ? 'bg-white/10 text-white' : 'text-brand-cream/80 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <item.icon className={`w-5 h-5 ${isActive ? 'text-brand-rose' : 'opacity-70'}`} />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 min-h-[calc(100vh-80px)]">
        <Outlet />
      </main>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import toast from 'react-hot-toast';
import { Loader2, Package, Search, X, Check, XCircle } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const STATUS_ORDER = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  // Modal states
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loadingOrderDetails, setLoadingOrderDetails] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const data = await adminService.getOrders();
      setOrders(data);
    } catch (error) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId: string, currentStatus: string, newStatus: string) => {
    const currentIndex = STATUS_ORDER.indexOf(currentStatus);
    const newIndex = STATUS_ORDER.indexOf(newStatus);
    
    if (newStatus !== 'cancelled' && currentStatus !== 'cancelled' && newIndex < currentIndex) {
      if (!window.confirm(`Are you sure you want to move the order backwards from ${currentStatus} to ${newStatus}?`)) {
        return;
      }
    }
    
    if (newStatus === 'cancelled' && !window.confirm('Are you sure you want to cancel this order?')) {
      return;
    }

    setUpdatingOrderId(orderId);
    try {
      await adminService.updateOrderStatus(orderId, newStatus);
      toast.success('Order status updated successfully');
      await fetchOrders();
    } catch (error) {
      toast.error('Failed to update status');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleViewOrder = async (orderId: string) => {
    setIsModalOpen(true);
    setLoadingOrderDetails(true);
    try {
      const data = await adminService.getOrder(orderId);
      setSelectedOrder(data);
    } catch (error) {
      toast.error('Failed to load order details');
      setIsModalOpen(false);
    } finally {
      setLoadingOrderDetails(false);
    }
  };

  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.order_number.toLowerCase().includes(search.toLowerCase()) ||
      (o.first_name && o.first_name.toLowerCase().includes(search.toLowerCase())) ||
      (o.email && o.email.toLowerCase().includes(search.toLowerCase()));
    
    const matchesStatus = statusFilter ? o.order_status === statusFilter : true;
    const matchesPayment = paymentFilter ? o.payment_status === paymentFilter : true;
    
    let matchesDate = true;
    if (dateFilter) {
      const orderDate = new Date(o.created_at).toISOString().split('T')[0];
      matchesDate = orderDate === dateFilter;
    }

    return matchesSearch && matchesStatus && matchesPayment && matchesDate;
  }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const handleExportCSV = () => {
    if (filteredOrders.length === 0) {
      toast.error('No orders to export');
      return;
    }
    
    const headers = ['Order ID', 'Customer Name', 'Customer Email', 'Date', 'Status', 'Payment Status', 'Total (LKR)'];
    const csvContent = [
      headers.join(','),
      ...filteredOrders.map((o: any) => 
        `"${o.order_number}","${o.first_name || ''} ${o.last_name || ''}","${o.email || ''}","${new Date(o.created_at).toLocaleString()}","${o.order_status}","${o.payment_status}","${o.total_amount}"`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `orders_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex flex-col sm:flex-row justify-between sm:items-end mb-10 gap-4">
        <div>
          <h1 className="text-4xl font-bold text-brand-brown font-serif tracking-tight mb-2">Orders</h1>
          <p className="text-brand-muted font-medium text-lg">Manage and update customer orders.</p>
        </div>
        <button 
          onClick={handleExportCSV}
          className="flex items-center px-4 py-2.5 text-sm font-bold text-brand-charcoal bg-brand-softwhite border border-brand-petal rounded-xl hover:bg-brand-blush hover:text-brand-strawberry transition-all duration-300 shadow-sm"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
          Export CSV
        </button>
      </div>

      <div className="bg-white rounded-[2rem] shadow-boutique border border-brand-petal/50 overflow-hidden mb-10">
        <div className="p-6 border-b border-brand-petal/50 flex flex-wrap gap-4 items-center justify-between bg-white">
          <div className="relative flex-grow max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search orders..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-blush focus:border-brand-blush outline-none"
            />
          </div>
          
          <div className="flex flex-wrap gap-3">
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-blush outline-none cursor-pointer"
            >
              <option value="">All Statuses</option>
              {STATUS_ORDER.map(status => (
                <option key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</option>
              ))}
            </select>

            <select 
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-blush outline-none cursor-pointer"
            >
              <option value="">All Payments</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>

            <input 
              type="date" 
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-blush outline-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-brand-strawberry" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-brand-softwhite/50 text-brand-muted text-[11px] uppercase tracking-[0.15em] font-bold">
                  <th className="py-5 px-8">Order ID</th>
                  <th className="py-5 px-8">Customer</th>
                  <th className="py-5 px-8">Date</th>
                  <th className="py-5 px-8">Total</th>
                  <th className="py-5 px-8">Status</th>
                  <th className="py-5 px-8">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-petal/50">
                {filteredOrders.length > 0 ? (
                  filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-brand-blush/20 transition-colors duration-200">
                      <td className="py-5 px-8 text-sm font-bold text-brand-brown font-serif tracking-wide">{order.order_number}</td>
                      <td className="py-5 px-8">
                        <div className="font-bold text-brand-charcoal">{order.first_name ? `${order.first_name} ${order.last_name}` : 'Guest'}</div>
                        <div className="text-brand-muted text-xs mt-0.5">{order.email}</div>
                      </td>
                      <td className="py-5 px-8 text-sm font-medium text-brand-muted">
                        {new Date(order.created_at).toLocaleString()}
                      </td>
                      <td className="py-5 px-8 text-sm font-bold text-brand-brown font-serif text-left">
                        LKR {order.total_amount.toLocaleString()}
                      </td>
                      <td className="py-5 px-8 text-sm flex items-center gap-2">
                        {updatingOrderId === order.id ? (
                          <div className="px-3 py-1.5 flex items-center text-slate-500 text-xs font-medium">
                            <Loader2 className="w-3 h-3 animate-spin mr-2" /> Updating...
                          </div>
                        ) : (
                          <div className="relative">
                            <select
                              value={order.order_status}
                              onChange={(e) => handleStatusChange(order.id, order.order_status, e.target.value)}
                              className={`px-3 py-1.5 pr-8 rounded-full text-xs font-bold uppercase tracking-wider border outline-none appearance-none cursor-pointer transition-colors shadow-sm
                                ${order.order_status === 'completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' : 
                                  order.order_status === 'pending' ? 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100' : 
                                  order.order_status === 'cancelled' ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100' :
                                  'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'}`}
                            >
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="preparing">Preparing</option>
                              <option value="ready">Ready</option>
                              <option value="completed">Completed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2">
                              <svg className="w-3 h-3 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-6 text-sm">
                        <button 
                          onClick={() => handleViewOrder(order.id)}
                          className="text-brand-strawberry hover:text-brand-rose font-medium text-sm transition-colors"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-sm text-slate-500">
                      <div className="flex flex-col items-center justify-center">
                        <Package className="w-12 h-12 text-slate-200 mb-3" />
                        No orders match your filters.
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h2 className="text-xl font-bold text-slate-900 font-serif">Order Details</h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-grow">
              {loadingOrderDetails ? (
                <div className="flex justify-center items-center h-48">
                  <Loader2 className="w-8 h-8 animate-spin text-brand-strawberry" />
                </div>
              ) : selectedOrder ? (
                <div className="space-y-8">
                  {/* Summary row */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-slate-50 p-4 rounded-xl">
                      <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Order ID</p>
                      <p className="font-semibold text-slate-900">{selectedOrder.order_number}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl">
                      <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Date</p>
                      <p className="font-semibold text-slate-900 text-sm">{new Date(selectedOrder.created_at).toLocaleString()}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl">
                      <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Status</p>
                      <p className="font-semibold text-slate-900 capitalize">{selectedOrder.order_status}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl">
                      <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Total</p>
                      <p className="font-bold text-brand-strawberry">{formatCurrency(selectedOrder.total_amount)}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 border-b pb-2">Customer Info</h3>
                      <p className="text-sm text-slate-600 mb-1"><span className="font-medium text-slate-900">Name:</span> {selectedOrder.first_name ? `${selectedOrder.first_name} ${selectedOrder.last_name}` : 'Guest'}</p>
                      <p className="text-sm text-slate-600 mb-1"><span className="font-medium text-slate-900">Email:</span> {selectedOrder.email || 'N/A'}</p>
                      <p className="text-sm text-slate-600 mb-1"><span className="font-medium text-slate-900">Phone:</span> {selectedOrder.phone || 'N/A'}</p>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 border-b pb-2">Delivery & Payment</h3>
                      <p className="text-sm text-slate-600 mb-1"><span className="font-medium text-slate-900">Payment:</span> <span className="capitalize">{selectedOrder.payment_method}</span> ({selectedOrder.payment_status})</p>
                      <p className="text-sm text-slate-600 mb-1"><span className="font-medium text-slate-900">Delivery Date:</span> {new Date(selectedOrder.delivery_date).toLocaleDateString()}</p>
                      <p className="text-sm text-slate-600 mb-1"><span className="font-medium text-slate-900">Delivery Fee:</span> {formatCurrency(selectedOrder.delivery_fee)}</p>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 border-b pb-2">Order Items</h3>
                    <div className="space-y-4">
                      {selectedOrder.items && selectedOrder.items.length > 0 ? (
                        selectedOrder.items.map((item: any) => (
                          <div key={item.id} className="flex gap-4 items-center bg-white border border-slate-100 p-3 rounded-xl shadow-sm">
                            <div className="w-16 h-16 rounded-lg bg-slate-100 overflow-hidden flex-shrink-0">
                              {item.image_url ? (
                                <img src={item.image_url} alt={item.product_name} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-300"><Package size={24}/></div>
                              )}
                            </div>
                            <div className="flex-grow">
                              <h4 className="font-medium text-slate-900">{item.product_name || 'Unknown Product'}</h4>
                              <p className="text-xs text-slate-500 mt-1">Qty: {item.quantity}</p>
                            </div>
                            <div className="font-bold text-slate-900">
                              {formatCurrency(item.unit_price * item.quantity)}
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-slate-500 italic">No items found for this order.</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t flex justify-end">
                    <div className="text-right">
                      <p className="text-sm text-slate-500 mb-1">Subtotal: {formatCurrency(selectedOrder.subtotal)}</p>
                      <p className="text-sm text-slate-500 mb-1">Delivery: {formatCurrency(selectedOrder.delivery_fee)}</p>
                      <p className="text-lg font-bold text-slate-900 mt-2 pt-2 border-t">Total: {formatCurrency(selectedOrder.total_amount)}</p>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

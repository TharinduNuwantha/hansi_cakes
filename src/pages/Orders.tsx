import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useOrders } from '../context/OrderContext';
import { formatCurrency } from '../utils/formatters';
import { Package, Clock, MessageCircle } from 'lucide-react';

const ORDER_STEPS = [
  { id: 'pending', label: 'Pending' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'preparing', label: 'Preparing' },
  { id: 'ready', label: 'Ready' },
  { id: 'completed', label: 'Completed' }
];

const OrderProgress = ({ currentStatus }: { currentStatus: string }) => {
  const status = currentStatus?.toLowerCase() || 'pending';
  
  if (status === 'cancelled') {
    return (
      <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center justify-center font-medium border border-red-100">
        This order has been cancelled.
      </div>
    );
  }

  const currentIndex = ORDER_STEPS.findIndex(s => s.id === status);
  const activeIndex = currentIndex === -1 ? 0 : currentIndex;

  return (
    <div className="w-full py-8 px-4 sm:px-12 border-b border-brand-rose/20 bg-white">
      <div className="relative">
        {/* Background Line */}
        <div className="absolute left-0 top-3 w-full h-1 bg-brand-rose/20 rounded-full"></div>
        
        {/* Active Line */}
        <div 
          className="absolute left-0 top-3 h-1 bg-brand-strawberry rounded-full transition-all duration-700 ease-in-out"
          style={{ width: `${(activeIndex / (ORDER_STEPS.length - 1)) * 100}%` }}
        ></div>

        {/* Steps */}
        <div className="relative flex justify-between">
          {ORDER_STEPS.map((step, index) => {
            const isCompleted = index <= activeIndex;
            const isCurrent = index === activeIndex;
            return (
              <div key={step.id} className="flex flex-col items-center">
                <div 
                  className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all duration-500 z-10
                    ${isCompleted 
                      ? 'bg-brand-strawberry border-brand-strawberry text-white shadow-md shadow-brand-strawberry/30' 
                      : 'bg-white border-brand-rose/40 text-transparent'
                    }
                    ${isCurrent ? 'ring-4 ring-brand-strawberry/20 scale-110' : ''}
                  `}
                >
                  {isCompleted && (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <span 
                  className={`mt-2.5 text-[11px] sm:text-xs tracking-wide uppercase transition-colors duration-300 absolute top-7 whitespace-nowrap
                    ${isCurrent ? 'text-brand-strawberry font-bold' : isCompleted ? 'text-brand-brown font-medium' : 'text-brand-charcoal/40 font-medium'}`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const Orders = () => {
  const { orders, refreshOrders } = useOrders();

  useEffect(() => {
    refreshOrders();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'pending': return 'bg-amber-100 text-amber-700';
      case 'confirmed': return 'bg-blue-100 text-blue-700';
      case 'preparing': return 'bg-purple-100 text-purple-700';
      case 'ready': return 'bg-indigo-100 text-indigo-700';
      case 'completed': return 'bg-emerald-100 text-emerald-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const handleSupport = (orderId: string, total: number | string) => {
    const phoneNumber = import.meta.env.VITE_WHATSAPP_NUMBER || '94771234567';
    const msg = `Hello Hansi Cakes, I need help with my order.
Order ID: ${orderId}
Total: ${typeof total === 'number' ? formatCurrency(total) : total}
Please help me with my order.`;
    window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  if (orders.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 bg-brand-softwhite">
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm border border-brand-rose/20 text-brand-rose">
          <Package size={40} />
        </div>
        <h2 className="font-heading font-bold text-3xl text-brand-brown mb-3">No orders found</h2>
        <p className="text-brand-charcoal/70 mb-8 text-center max-w-md">You haven't placed any orders with us yet.</p>
        <Link to="/cakes" className="bg-brand-strawberry text-white px-8 py-3.5 rounded-full font-medium hover:bg-brand-brown transition-all shadow-lg shadow-brand-strawberry/20">
          Start Shopping
        </Link>
      </div>
    );
  }

  const sortedOrders = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="bg-brand-softwhite min-h-screen py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-heading font-bold text-3xl md:text-4xl text-brand-brown mb-8 text-center md:text-left">
          My Orders
        </h1>

        <div className="space-y-8">
          {sortedOrders.map((order) => (
            <div key={order.orderId} className="bg-white rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-brand-rose/20 overflow-hidden flex flex-col">
              {/* Header */}
              <div className="bg-brand-blush/30 px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-brand-rose/20">
                <div>
                  <p className="text-xs text-brand-charcoal/60 uppercase tracking-wider mb-1">Order Placed</p>
                  <p className="font-medium text-brand-brown text-sm">
                    {new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute:'2-digit' })}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-brand-charcoal/60 uppercase tracking-wider mb-1">Order ID</p>
                  <p className="font-semibold text-brand-brown text-sm">{order.orderId}</p>
                </div>
                <div>
                  <p className="text-xs text-brand-charcoal/60 uppercase tracking-wider mb-1">Total Amount</p>
                  <p className="font-bold text-brand-brown">{typeof order.total === 'number' ? formatCurrency(order.total) : order.total}</p>
                </div>
                <div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase ${getStatusColor(order.orderStatus)}`}>
                    {order.orderStatus}
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <OrderProgress currentStatus={order.orderStatus} />

              {/* Body */}
              <div className="p-6 flex flex-col md:flex-row gap-8">
                <div className="flex-grow space-y-5">
                  <h4 className="text-sm font-bold tracking-wider text-brand-charcoal/50 uppercase mb-2 border-b border-brand-rose/20 pb-2">Order Items</h4>
                  {order.items.map(item => (
                    <div key={item.id} className="flex gap-4 items-center">
                      <div className="w-20 h-20 rounded-xl overflow-hidden bg-brand-softwhite border border-brand-rose/10 flex-shrink-0 shadow-sm">
                        <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                      </div>
                      <div>
                        <h4 className="font-heading font-semibold text-brand-brown text-lg">{item.product.name}</h4>
                        <p className="text-sm text-brand-charcoal/70 font-medium">Qty: {item.quantity}</p>
                        <p className="text-sm font-bold text-brand-strawberry mt-0.5">{formatCurrency(item.product.price * item.quantity)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Timeline / Actions */}
                <div className="md:w-72 flex-shrink-0 bg-brand-softwhite/50 rounded-2xl p-5 border border-brand-rose/20 flex flex-col justify-between">
                  <div className="mb-6 space-y-4">
                    <div>
                      <h5 className="text-xs font-bold tracking-wider text-brand-charcoal/50 uppercase mb-1.5 flex items-center"><Clock size={14} className="mr-1.5 text-brand-strawberry" /> Delivery Info</h5>
                      <p className="text-sm font-medium text-brand-brown">{order.estimatedDelivery}</p>
                      {order.deliveryMethod && (
                        <p className="text-xs text-brand-charcoal/70 mt-1 capitalize flex items-center gap-1">
                          <Package size={12} /> {order.deliveryMethod.replace('_', ' ')}
                        </p>
                      )}
                    </div>
                    
                    <div className="pt-3 border-t border-brand-rose/20">
                      <h5 className="text-xs font-bold tracking-wider text-brand-charcoal/50 uppercase mb-1.5">Payment Details</h5>
                      <div className="flex justify-between items-center text-sm font-medium text-brand-brown capitalize">
                        <span>{order.paymentMethod}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider
                          ${order.paymentStatus === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                          {order.paymentStatus}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => handleSupport(order.orderId, order.total)}
                    className="w-full bg-white border-2 border-brand-strawberry/20 text-brand-charcoal rounded-xl py-3 text-sm font-bold tracking-wide hover:bg-brand-strawberry hover:text-white hover:border-brand-strawberry transition-all duration-300 flex items-center justify-center shadow-sm"
                  >
                    <MessageCircle size={18} className="mr-2 text-[#25D366] group-hover:text-white" /> WhatsApp Support
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Orders;

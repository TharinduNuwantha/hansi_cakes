import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useOrders } from '../context/OrderContext';
import { formatCurrency } from '../utils/formatters';
import { Package, Clock, MessageCircle } from 'lucide-react';

const Orders = () => {
  const { orders, refreshOrders } = useOrders();

  useEffect(() => {
    refreshOrders();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ORDER RECEIVED': return 'bg-amber-100 text-amber-700';
      case 'ORDER CONFIRMED': return 'bg-blue-100 text-blue-700';
      case 'PREPARING':
      case 'BAKING': return 'bg-purple-100 text-purple-700';
      case 'READY':
      case 'OUT FOR DELIVERY': return 'bg-indigo-100 text-indigo-700';
      case 'DELIVERED': return 'bg-emerald-100 text-emerald-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const handleSupport = (orderId: string, total: number | string) => {
    const phoneNumber = import.meta.env.VITE_WHATSAPP_NUMBER || '94771234567';
    const msg = `Hello Hansi Cakes, I need help with my order.
Order ID: \${orderId}
Total: \${typeof total === 'number' ? formatCurrency(total) : total}
Please help me with my order.`;
    window.open(`https://wa.me/\${phoneNumber}?text=\${encodeURIComponent(msg)}`, '_blank');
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

  // Sort orders by newest first
  const sortedOrders = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="bg-brand-softwhite min-h-screen py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-heading font-bold text-3xl md:text-4xl text-brand-brown mb-8 text-center md:text-left">
          My Orders
        </h1>

        <div className="space-y-6">
          {sortedOrders.map((order) => (
            <div key={order.orderId} className="bg-white rounded-3xl shadow-sm border border-brand-rose/20 overflow-hidden">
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
                  <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase \${getStatusColor(order.orderStatus)}`}>
                    {order.orderStatus}
                  </span>
                </div>
              </div>

              {/* Body */}
              <div className="p-6 flex flex-col md:flex-row gap-6">
                <div className="flex-grow space-y-4">
                  {order.items.map(item => (
                    <div key={item.id} className="flex gap-4">
                      <div className="w-20 h-20 rounded-xl overflow-hidden bg-brand-softwhite border border-brand-rose/10 flex-shrink-0">
                        <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <h4 className="font-heading font-semibold text-brand-brown">{item.product.name}</h4>
                        <p className="text-sm text-brand-charcoal/70">Qty: {item.quantity}</p>
                        <p className="text-sm font-medium text-brand-brown mt-1">{formatCurrency(item.product.price * item.quantity)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Timeline / Actions */}
                <div className="md:w-64 flex-shrink-0 border-t md:border-t-0 md:border-l border-brand-rose/20 pt-4 md:pt-0 md:pl-6 flex flex-col justify-between">
                  <div className="mb-6">
                    <h5 className="text-sm font-medium text-brand-brown mb-2 flex items-center"><Clock size={14} className="mr-1.5 text-brand-strawberry" /> Estimated Delivery</h5>
                    <p className="text-sm text-brand-charcoal/80">{order.estimatedDelivery}</p>
                  </div>
                  
                  <button 
                    onClick={() => handleSupport(order.orderId, order.total)}
                    className="w-full bg-white border border-brand-rose text-brand-charcoal rounded-full py-2.5 text-sm font-medium hover:bg-brand-rose/10 transition-colors flex items-center justify-center"
                  >
                    <MessageCircle size={16} className="mr-2 text-[#25D366]" /> WhatsApp Support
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

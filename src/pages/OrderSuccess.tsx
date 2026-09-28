import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Order } from '../types';
import { getOrderById } from '../services/orderService';
import { formatCurrency } from '../utils/formatters';
import { CheckCircle, Package, ArrowRight } from 'lucide-react';

const OrderSuccess = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!orderId) return;
      setIsLoading(true);
      const data = await getOrderById(orderId);
      if (data) setOrder(data);
      setIsLoading(false);
    };
    fetchOrder();
  }, [orderId]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-softwhite">
        <div className="w-12 h-12 border-4 border-brand-rose border-t-brand-strawberry rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-brand-softwhite p-4 text-center">
        <h2 className="font-heading font-bold text-3xl text-brand-brown mb-4">Order Not Found</h2>
        <Link to="/" className="bg-brand-strawberry text-white px-6 py-3 rounded-full hover:bg-brand-brown transition-colors">
          Return Home
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-brand-softwhite min-h-screen py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="bg-white rounded-3xl shadow-sm border border-brand-rose/20 p-8 md:p-12 text-center mb-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand-blush via-brand-strawberry to-brand-peach"></div>
          
          <div className="w-20 h-20 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} />
          </div>
          
          <h1 className="font-heading font-bold text-3xl md:text-4xl text-brand-brown mb-3">
            Your sweet order is confirmed!
          </h1>
          <p className="text-brand-charcoal/70 mb-8 max-w-md mx-auto">
            Thank you for choosing Hansi Cakes. We've received your order and our bakers are getting ready to prepare your sweet treat.
          </p>
          
          <div className="bg-brand-softwhite rounded-2xl p-6 mb-8 inline-block text-left w-full max-w-sm border border-brand-rose/20">
            <p className="text-sm text-brand-charcoal/60 mb-1">Order Number</p>
            <p className="font-bold text-brand-brown text-xl mb-4">{order.orderId}</p>
            
            <p className="text-sm text-brand-charcoal/60 mb-1">Estimated Delivery</p>
            <p className="font-medium text-brand-brown">{order.estimatedDelivery}</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to={`/orders`} className="bg-brand-strawberry text-white px-8 py-3.5 rounded-full font-semibold hover:bg-brand-brown transition-all shadow-lg shadow-brand-strawberry/20 flex items-center justify-center">
              <Package size={18} className="mr-2" /> Track My Order
            </Link>
            <Link to="/cakes" className="bg-white text-brand-brown border border-brand-rose/40 px-8 py-3.5 rounded-full font-semibold hover:bg-brand-rose/20 transition-colors flex items-center justify-center">
              Continue Shopping <ArrowRight size={18} className="ml-2" />
            </Link>
          </div>
        </div>

        {/* Order Details Summary */}
        <div className="bg-white rounded-3xl shadow-sm border border-brand-rose/20 p-8 md:p-12">
          <h3 className="font-heading font-semibold text-2xl text-brand-brown mb-6 border-b border-brand-rose/20 pb-4">Order Details</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div>
              <h4 className="font-medium text-brand-brown mb-3 text-sm">Delivery Information</h4>
              <p className="text-sm text-brand-charcoal/80 mb-1">{order.customer.name}</p>
              <p className="text-sm text-brand-charcoal/80 mb-1">{order.customer.phone}</p>
              <p className="text-sm text-brand-charcoal/80 mt-2">{order.deliveryAddress}</p>
              <p className="text-sm text-brand-charcoal/80 mt-2">
                <span className="font-medium">Method:</span> {order.deliveryMethod.replace('_', ' ').toUpperCase()}
              </p>
            </div>
            <div>
              <h4 className="font-medium text-brand-brown mb-3 text-sm">Payment Information</h4>
              <p className="text-sm text-brand-charcoal/80 mb-1">
                <span className="font-medium">Method:</span> {order.paymentMethod === 'online' ? 'Online Payment' : 'Cash on Delivery'}
              </p>
              <p className="text-sm text-brand-charcoal/80 mb-1">
                <span className="font-medium">Status:</span> {order.paymentStatus === 'completed' ? 'Paid' : 'Pending'}
              </p>
            </div>
          </div>

          <div className="border-t border-brand-rose/20 pt-6">
            <h4 className="font-medium text-brand-brown mb-4 text-sm">Items Ordered</h4>
            <div className="space-y-4 mb-6">
              {order.items.map(item => (
                <div key={item.id} className="flex gap-4 text-sm">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                    <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-grow">
                    <p className="font-medium text-brand-brown">{item.product.name}</p>
                    <p className="text-brand-charcoal/60 text-xs mt-0.5">Size: {item.selectedSize} | Qty: {item.quantity}</p>
                  </div>
                  <div className="font-medium text-brand-brown">
                    {formatCurrency(item.product.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm text-brand-charcoal/80 pt-4 border-t border-brand-rose/10">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span>{typeof order.deliveryFee === 'number' ? formatCurrency(order.deliveryFee) : order.deliveryFee}</span>
              </div>
              <div className="flex justify-between items-center font-bold text-brand-brown text-lg pt-2 mt-2 border-t border-brand-rose/10">
                <span>Total</span>
                <span>{typeof order.total === 'number' ? formatCurrency(order.total) : order.total}</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default OrderSuccess;

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/formatters';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react';

const Cart = () => {
  const { cart, removeFromCart, updateQuantity, cartTotal } = useCart();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 bg-brand-softwhite">
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm border border-brand-rose/20 text-brand-rose">
          <ShoppingBag size={40} />
        </div>
        <h2 className="font-heading font-bold text-3xl text-brand-brown mb-3">Your cake box is empty.</h2>
        <p className="text-brand-charcoal/70 mb-8 text-center max-w-md">Looks like you haven't added any sweet treats yet. Let's fix that!</p>
        <Link to="/cakes" className="bg-brand-strawberry text-white px-8 py-3.5 rounded-full font-medium hover:bg-brand-brown transition-all shadow-lg shadow-brand-strawberry/20">
          Find Something Sweet
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-brand-softwhite min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-heading font-bold text-3xl md:text-4xl text-brand-brown mb-8">
          Your Cart
        </h1>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Cart Items */}
          <div className="flex-grow space-y-4">
            {cart.map((item) => (
              <div key={item.id} className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-brand-rose/20 flex flex-col sm:flex-row gap-6">
                <Link to={`/cakes/\${item.product.slug}`} className="w-full sm:w-32 h-32 flex-shrink-0 bg-brand-softwhite rounded-xl overflow-hidden block">
                  <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                </Link>
                
                <div className="flex-grow flex flex-col justify-between">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <Link to={`/cakes/\${item.product.slug}`} className="font-heading font-semibold text-lg text-brand-brown hover:text-brand-strawberry transition-colors block mb-1">
                        {item.product.name}
                      </Link>
                      <div className="text-sm text-brand-charcoal/70 space-y-1">
                        {item.selectedSize && <p>Size: <span className="font-medium text-brand-charcoal">{item.selectedSize}</span></p>}
                        {item.message && <p>Message: <span className="italic">"{item.message}"</span></p>}
                      </div>
                    </div>
                    <div className="font-semibold text-brand-brown text-lg whitespace-nowrap">
                      {formatCurrency(item.product.price * item.quantity)}
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-4 sm:mt-0">
                    <div className="flex items-center border border-brand-rose/40 rounded-full px-3 py-1.5 bg-brand-softwhite">
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="text-brand-charcoal hover:text-brand-strawberry p-1"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="font-semibold text-brand-brown w-8 text-center text-sm">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="text-brand-charcoal hover:text-brand-strawberry p-1"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="text-red-500 hover:text-red-600 p-2 flex items-center text-sm font-medium transition-colors bg-red-50 hover:bg-red-100 rounded-lg"
                    >
                      <Trash2 size={16} className="sm:mr-1" />
                      <span className="hidden sm:inline">Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="w-full lg:w-[400px] flex-shrink-0">
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-brand-rose/20 sticky top-28">
              <h3 className="font-heading font-semibold text-2xl text-brand-brown mb-6 border-b border-brand-rose/20 pb-4">Order Summary</h3>
              
              <div className="space-y-4 mb-6 text-brand-charcoal text-sm">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-medium">{formatCurrency(cartTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span className="text-brand-charcoal/60 italic">Calculated at checkout</span>
                </div>
              </div>
              
              <div className="border-t border-brand-rose/20 pt-4 mb-8">
                <div className="flex justify-between items-end">
                  <span className="font-medium text-brand-brown">Estimated Total</span>
                  <span className="font-bold text-2xl text-brand-brown">{formatCurrency(cartTotal)}</span>
                </div>
              </div>
              
              <button 
                onClick={() => navigate('/checkout')}
                className="w-full bg-brand-strawberry text-white rounded-full py-4 font-semibold hover:bg-brand-brown transition-all shadow-lg shadow-brand-strawberry/20 flex items-center justify-center"
              >
                Proceed to Checkout <ArrowRight size={18} className="ml-2" />
              </button>
              
              <div className="mt-4 text-center">
                <Link to="/cakes" className="text-sm font-medium text-brand-strawberry hover:text-brand-brown transition-colors">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;

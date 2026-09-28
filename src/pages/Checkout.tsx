import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/formatters';
import { calculateDistanceKm, getDeliveryFee, DELIVERY_CONFIG } from '../services/deliveryService';
import { saveOrder } from '../services/orderService';
import { useJsApiLoader, Autocomplete } from '@react-google-maps/api';
import { MapPin, CreditCard, Banknote, AlertCircle, Loader } from 'lucide-react';

const LIBRARIES: "places"[] = ["places"];

const Checkout = () => {
  const { cart, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    addressNotes: ''
  });

  // Location State
  const [address, setAddress] = useState('');
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [deliveryFee, setDeliveryFee] = useState<number | 'external' | null>(null);
  const [autocomplete, setAutocomplete] = useState<google.maps.places.Autocomplete | null>(null);

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState<'online' | 'cod' | ''>('');
  const [deliveryMethod, setDeliveryMethod] = useState<'store_delivery' | 'uber' | 'pickme'>('store_delivery');

  // Processing State
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  // Load Maps API
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
    libraries: LIBRARIES
  });

  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/checkout');
      return;
    }
    
    if (cart.length === 0) {
      navigate('/cart');
    }
  }, [isAuthenticated, cart, navigate]);

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: `${user.first_name} ${user.last_name}`.trim(),
        email: user.email || '',
        phone: user.phone || ''
      }));
    }
  }, [user]);

  // Handle Location Selection
  const onPlaceChanged = () => {
    if (autocomplete !== null) {
      const place = autocomplete.getPlace();
      if (place.geometry && place.geometry.location) {
        const lat = place.geometry.location.lat();
        const lng = place.geometry.location.lng();
        setLocation({ lat, lng });
        setAddress(place.formatted_address || place.name || '');

        // Calculate distance
        const dist = calculateDistanceKm(
          DELIVERY_CONFIG.storeLocation.lat,
          DELIVERY_CONFIG.storeLocation.lng,
          lat,
          lng
        );
        setDistance(dist);

        // Determine fee & available methods
        const fee = getDeliveryFee(dist);
        setDeliveryFee(fee);

        if (dist > DELIVERY_CONFIG.maxCodDistanceKm) {
          if (paymentMethod === 'cod') setPaymentMethod(''); // Reset if invalid
          setDeliveryMethod('uber'); // Default for external
        } else {
          setDeliveryMethod('store_delivery');
        }
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.name || !formData.phone || !address || !location) {
      setError('Please fill in all required fields and select a valid delivery location from the suggestions.');
      return;
    }

    if (!paymentMethod) {
      setError('Please select a payment method.');
      return;
    }

    if (paymentMethod === 'cod' && distance && distance > DELIVERY_CONFIG.maxCodDistanceKm) {
      setError('Cash on Delivery is unavailable for locations beyond 15 km.');
      return;
    }

    setIsProcessing(true);

    try {
      // Simulate payment processing if online
      if (paymentMethod === 'online') {
        await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate gateway
      }

      const totalValue: number | string = deliveryFee === 'external' ? 'Calculated on dispatch' : (cartTotal + (deliveryFee as number));

      const orderData = {
        customer: {
          name: formData.name,
          phone: formData.phone,
          email: formData.email
        },
        items: cart,
        deliveryAddress: address,
        deliveryLocation: location,
        distanceKm: distance || 0,
        deliveryMethod,
        deliveryFee: deliveryFee === 'external' ? ('To be confirmed' as any) : (deliveryFee as number),
        paymentMethod,
        paymentStatus: paymentMethod === 'online' ? 'completed' : 'pending' as 'completed' | 'pending',
        subtotal: cartTotal,
        total: totalValue as any,
        estimatedDelivery: '1-2 hours after dispatch',
        notes: formData.addressNotes
      };

      const savedOrder = await saveOrder(orderData);
      clearCart();
      navigate(`/order-success/\${savedOrder.orderId}`);
      
    } catch (err) {
      setError('Something went wrong processing your order. Please try again.');
      setIsProcessing(false);
    }
  };

  const totalAmount = deliveryFee === 'external' ? cartTotal : cartTotal + (deliveryFee || 0);

  return (
    <div className="bg-brand-softwhite min-h-screen py-8 md:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-heading font-bold text-3xl md:text-4xl text-brand-brown mb-8 text-center md:text-left">
          Checkout
        </h1>

        <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-8">
          
          <div className="flex-grow space-y-8">
            
            {/* Step 1: Customer Details */}
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-brand-rose/20">
              <h2 className="font-heading font-semibold text-xl text-brand-brown mb-6 flex items-center">
                <span className="w-8 h-8 rounded-full bg-brand-blush text-brand-strawberry flex items-center justify-center mr-3 text-sm">1</span>
                Customer Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-brand-charcoal mb-1">Full Name *</label>
                  <input type="text" name="name" required value={formData.name} onChange={handleInputChange} className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-strawberry/50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-brand-charcoal mb-1">Mobile Number *</label>
                  <input type="tel" name="phone" required placeholder="07XXXXXXXX" value={formData.phone} onChange={handleInputChange} className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-strawberry/50" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-brand-charcoal mb-1">Email Address</label>
                  <input type="email" name="email" value={formData.email} onChange={handleInputChange} className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-strawberry/50" />
                </div>
              </div>
            </div>

            {/* Step 2: Delivery Location */}
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-brand-rose/20">
              <h2 className="font-heading font-semibold text-xl text-brand-brown mb-6 flex items-center">
                <span className="w-8 h-8 rounded-full bg-brand-blush text-brand-strawberry flex items-center justify-center mr-3 text-sm">2</span>
                Delivery Location
              </h2>
              
              <div className="mb-6">
                <label className="block text-sm font-medium text-brand-charcoal mb-2">Search your address *</label>
                {!isLoaded ? (
                  <div className="w-full bg-gray-100 rounded-xl px-4 py-3 text-sm text-gray-500 flex items-center">
                    <Loader size={16} className="animate-spin mr-2" /> Loading Maps...
                  </div>
                ) : loadError ? (
                  <div className="w-full bg-red-50 text-red-600 rounded-xl px-4 py-3 text-sm border border-red-200">
                    Error loading maps. Check API key.
                  </div>
                ) : (
                  <Autocomplete onLoad={(auto) => setAutocomplete(auto)} onPlaceChanged={onPlaceChanged}>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Start typing your address..."
                        className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-strawberry/50"
                        onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }}
                      />
                      <MapPin size={18} className="absolute left-3.5 top-3.5 text-brand-strawberry" />
                    </div>
                  </Autocomplete>
                )}
                <p className="text-xs text-brand-charcoal/60 mt-2 ml-1">Please select an address from the suggestions to calculate delivery.</p>
              </div>

              {location && distance !== null && (
                <div className="bg-brand-blush/30 rounded-xl p-4 mb-6 border border-brand-rose/30">
                  <h4 className="font-medium text-brand-brown mb-2 text-sm">Delivery Calculation</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-brand-charcoal/60 block">Distance:</span>
                      <span className="font-semibold text-brand-brown">{distance.toFixed(1)} km</span>
                    </div>
                    <div>
                      <span className="text-brand-charcoal/60 block">Delivery Fee:</span>
                      <span className="font-semibold text-brand-brown">
                        {deliveryFee === 'external' ? 'External Service' : formatCurrency(deliveryFee as number)}
                      </span>
                    </div>
                  </div>
                  
                  {deliveryFee === 'external' && (
                    <div className="mt-4 bg-amber-50 border border-amber-200 rounded-lg p-3">
                      <p className="text-sm text-amber-800 flex items-start">
                        <AlertCircle size={16} className="mr-2 flex-shrink-0 mt-0.5" />
                        <span>Your location is outside our standard 15km delivery area. Delivery will need to be arranged separately.</span>
                      </p>
                      <div className="mt-3 flex gap-3">
                        <label className="flex items-center text-sm cursor-pointer bg-white px-3 py-2 rounded border border-amber-200 w-1/2">
                          <input type="radio" name="externalDelivery" checked={deliveryMethod === 'uber'} onChange={() => setDeliveryMethod('uber')} className="mr-2 text-brand-strawberry focus:ring-brand-strawberry"/> Uber
                        </label>
                        <label className="flex items-center text-sm cursor-pointer bg-white px-3 py-2 rounded border border-amber-200 w-1/2">
                          <input type="radio" name="externalDelivery" checked={deliveryMethod === 'pickme'} onChange={() => setDeliveryMethod('pickme')} className="mr-2 text-brand-strawberry focus:ring-brand-strawberry"/> PickMe
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-brand-charcoal mb-1">Additional Delivery Notes (Optional)</label>
                <textarea name="addressNotes" value={formData.addressNotes} onChange={handleInputChange} placeholder="e.g. Near the supermarket, blue gate..." rows={3} className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-strawberry/50"></textarea>
              </div>
            </div>

            {/* Step 3: Payment */}
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-brand-rose/20">
              <h2 className="font-heading font-semibold text-xl text-brand-brown mb-6 flex items-center">
                <span className="w-8 h-8 rounded-full bg-brand-blush text-brand-strawberry flex items-center justify-center mr-3 text-sm">3</span>
                Payment Method
              </h2>
              
              <div className="space-y-4">
                <label className={`block border rounded-xl p-4 cursor-pointer transition-colors \${paymentMethod === 'online' ? 'border-brand-strawberry bg-brand-blush/10 shadow-sm' : 'border-gray-200 hover:border-brand-rose'}`}>
                  <div className="flex items-center">
                    <input type="radio" name="payment" value="online" checked={paymentMethod === 'online'} onChange={() => setPaymentMethod('online')} className="w-4 h-4 text-brand-strawberry focus:ring-brand-strawberry" />
                    <CreditCard size={20} className="ml-3 mr-3 text-brand-charcoal" />
                    <div>
                      <span className="block font-medium text-brand-brown">Online Payment</span>
                      <span className="text-xs text-brand-charcoal/60">Pay securely via Credit/Debit Card</span>
                    </div>
                  </div>
                  {paymentMethod === 'online' && (
                    <div className="mt-4 ml-7 bg-brand-softwhite p-3 rounded-lg border border-brand-rose/20 text-xs text-brand-charcoal/70 flex items-start">
                      <AlertCircle size={14} className="mr-1.5 mt-0.5 text-brand-strawberry flex-shrink-0" />
                      This is a simulated demo payment. No real card is required.
                    </div>
                  )}
                </label>

                <label className={`block border rounded-xl p-4 transition-colors \${
                  distance && distance > DELIVERY_CONFIG.maxCodDistanceKm 
                    ? 'border-gray-100 bg-gray-50 opacity-60 cursor-not-allowed' 
                    : paymentMethod === 'cod' 
                      ? 'border-brand-strawberry bg-brand-blush/10 shadow-sm cursor-pointer' 
                      : 'border-gray-200 hover:border-brand-rose cursor-pointer'
                }`}>
                  <div className="flex items-center">
                    <input 
                      type="radio" 
                      name="payment" 
                      value="cod" 
                      checked={paymentMethod === 'cod'} 
                      onChange={() => setPaymentMethod('cod')}
                      disabled={distance !== null && distance > DELIVERY_CONFIG.maxCodDistanceKm}
                      className="w-4 h-4 text-brand-strawberry focus:ring-brand-strawberry disabled:opacity-50" 
                    />
                    <Banknote size={20} className="ml-3 mr-3 text-brand-charcoal" />
                    <div>
                      <span className="block font-medium text-brand-brown">Cash on Delivery</span>
                      <span className="text-xs text-brand-charcoal/60">Pay when your sweet box arrives</span>
                    </div>
                  </div>
                  {distance !== null && distance > DELIVERY_CONFIG.maxCodDistanceKm && (
                     <div className="mt-2 ml-7 text-xs text-red-500 font-medium">
                       Unavailable for locations beyond 15km.
                     </div>
                  )}
                </label>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 text-sm flex items-start">
                <AlertCircle size={18} className="mr-2 flex-shrink-0 mt-0.5" />
                {error}
              </div>
            )}

          </div>

          {/* Sidebar Summary */}
          <div className="w-full lg:w-[400px] flex-shrink-0">
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-brand-rose/20 sticky top-28">
              <h3 className="font-heading font-semibold text-xl text-brand-brown mb-4 border-b border-brand-rose/20 pb-4">Order Summary</h3>
              
              <div className="space-y-4 mb-6">
                {cart.map(item => (
                  <div key={item.id} className="flex gap-3 text-sm border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                      <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                      <span className="absolute -top-1 -right-1 bg-brand-charcoal text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold z-10">{item.quantity}</span>
                    </div>
                    <div className="flex-grow">
                      <p className="font-medium text-brand-brown line-clamp-1">{item.product.name}</p>
                      <p className="text-brand-charcoal/60 text-xs">{item.selectedSize}</p>
                    </div>
                    <div className="font-medium text-brand-brown whitespace-nowrap">
                      {formatCurrency(item.product.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="space-y-3 mb-6 text-brand-charcoal text-sm border-t border-brand-rose/20 pt-4">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-medium">{formatCurrency(cartTotal)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Delivery</span>
                  <span className="font-medium">
                    {deliveryFee === null 
                      ? <span className="text-xs text-brand-charcoal/50 italic">Select address</span>
                      : deliveryFee === 'external'
                        ? <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded">TBC via {deliveryMethod === 'store_delivery' ? '' : deliveryMethod === 'pickme' ? 'PickMe' : 'Uber'}</span>
                        : formatCurrency(deliveryFee)
                    }
                  </span>
                </div>
              </div>
              
              <div className="border-t border-brand-rose/20 pt-4 mb-8">
                <div className="flex justify-between items-end">
                  <span className="font-medium text-brand-brown">Total</span>
                  <span className="font-bold text-2xl text-brand-brown">
                    {deliveryFee === 'external' ? formatCurrency(cartTotal) + ' +' : formatCurrency(totalAmount)}
                  </span>
                </div>
                {deliveryFee === 'external' && (
                  <p className="text-xs text-right text-brand-charcoal/60 mt-1">+ Delivery charge to be paid to driver</p>
                )}
              </div>
              
              <button 
                type="submit"
                disabled={isProcessing}
                className="w-full bg-brand-strawberry text-white rounded-full py-4 font-semibold hover:bg-brand-brown transition-all shadow-lg shadow-brand-strawberry/20 flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <><Loader size={18} className="animate-spin mr-2" /> Processing...</>
                ) : (
                  'Place Order'
                )}
              </button>
            </div>
          </div>
          
        </form>
      </div>
    </div>
  );
};

export default Checkout;
